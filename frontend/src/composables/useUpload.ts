import { ref, watch } from 'vue';
import { useUploadStore } from '@/stores/upload';
import { storeToRefs } from 'pinia';
import { apiUrl, buildHeaders } from '@/utils/api';
import { useAuth } from './useAuth';
import type { IUploadTask, IInitUploadResponse } from '@/models/upload';
import { UploadStatus } from '@/models/upload';
import axios from 'axios';

export const useUpload = () => {
  const uploadStore = useUploadStore();
  const { tasks, maxConcurrent, chunkSize } = storeToRefs(uploadStore);
  const { accessToken } = useAuth();
  
  const isProcessing = ref(false);
  const activeUploads = ref(0);

  const STORAGE_KEY = 'upload-tasks';
  
  const saveToStorage = () => {
    const serializable = tasks.value.map(task => ({
      ...task,
      file: undefined, 
      abortController: undefined,
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
  };

  const loadFromStorage = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        tasks.value = parsed.filter((t: IUploadTask) => 
          t.status !== UploadStatus.COMPLETED && t.status !== UploadStatus.CANCELLED
        );
      } catch (e) {
        console.error('Failed to load saved uploads:', e);
      }
    }
  };

  watch(tasks, saveToStorage, { deep: true });

  const addFiles = async (files: File[]) => {
    for (const file of files) {
      const task: IUploadTask = {
        id: crypto.randomUUID(),
        file,
        filename: file.name,
        fileSize: file.size,
        mimeType: file.type,
        status: UploadStatus.QUEUED,
        progress: 0,
        uploadedParts: [],
        totalParts: Math.ceil(file.size / chunkSize.value),
        presignedUrls: [],
        retryCount: 0,
        createdAt: new Date(),
      };
      
      tasks.value.push(task);
    }
    
    processQueue();
  };

  const processQueue = async () => {
    if (isProcessing.value) return;
    isProcessing.value = true;

    while (true) {
      const queuedTasks = tasks.value.filter(t => t.status === UploadStatus.QUEUED);
      
      if (queuedTasks.length === 0 || activeUploads.value >= maxConcurrent.value) {
        break;
      }

      const task = queuedTasks[0];
      activeUploads.value++;
      
      uploadFile(task!).finally(() => {
        activeUploads.value--;
        processQueue();
      });
    }

    isProcessing.value = false;
  };

  const uploadFile = async (task: IUploadTask) => {
    try {
      task.status = UploadStatus.UPLOADING;
      task.abortController = new AbortController();

      const initResponse = await axios.post<{ result: IInitUploadResponse }>(
        apiUrl('/upload/init'),
        {
          filename: task.filename,
          mimeType: task.mimeType,
          fileSize: task.fileSize,
          totalParts: task.totalParts,
        },
        {
          headers: buildHeaders({
            Authorization: `Bearer ${accessToken.value}`,
          }),
          signal: task.abortController.signal,
        }
      );

      const { upload, presignedUrls } = initResponse.data.result || initResponse.data;
      task.id = upload.id;
      task.s3UploadId = upload.s3UploadId;
      task.presignedUrls = presignedUrls;

      await uploadParts(task);

      try {
        const statusResponse = await axios.get(
          apiUrl(`/upload/${task.id}/status`),
          {
            headers: buildHeaders({
              Authorization: `Bearer ${accessToken.value}`,
            }),
          }
        );

        const finalUpload = statusResponse.data?.result || statusResponse.data;
        task.s3Url = finalUpload?.s3Url || finalUpload?.cdnUrl;
        task.status = UploadStatus.COMPLETED;
        task.progress = 100;
      } catch (error) {
        console.error('Failed to fetch final upload status:', error);
        // Still mark as completed even if status fetch fails
        task.status = UploadStatus.COMPLETED;
        task.progress = 100;
      }
      
    } catch (error: any) {
      if (error.name === 'CanceledError' || error.name === 'AbortError') {
        task.status = UploadStatus.CANCELLED;
      } else {
        task.status = UploadStatus.FAILED;
        task.error = error.message;
        task.retryCount++;
        
        // Auto-retry up to 3 times
        if (task.retryCount < 3) {
          setTimeout(() => retryUpload(task.id), 2000 * task.retryCount);
        }
      }
    }
  };

  const uploadParts = async (task: IUploadTask) => {
    const missingParts = Array.from({ length: task.totalParts }, (_, i) => i)
      .filter(i => !task.uploadedParts.includes(i));

    for (const partIndex of missingParts) {
      if (task.status === UploadStatus.PAUSED || task.status === UploadStatus.CANCELLED) {
        break;
      }

      await uploadPart(task, partIndex);
    }
  };

  const uploadPart = async (task: IUploadTask, partIndex: number, maxRetries = 3) => {
    const start = partIndex * chunkSize.value;
    const end = Math.min(start + chunkSize.value, task.fileSize);
    const chunk = task.file.slice(start, end);
    const partNumber = partIndex + 1;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const uploadResponse = await axios.put(
          task.presignedUrls[partIndex]!,
          chunk,
          {
            headers: {
              'Content-Type': task.mimeType,
            },
            signal: task.abortController?.signal,
            onUploadProgress: (progressEvent) => {
              const partProgress = (progressEvent.loaded / progressEvent.total!) * 100;
              const overallProgress = ((task.uploadedParts.length + partProgress / 100) / task.totalParts) * 100;
              task.progress = Math.round(overallProgress);
            },
          }
        );

        const etag = uploadResponse.headers.etag?.replace(/"/g, '');
        
        await axios.post(
          apiUrl('/upload/confirm-part'),
          {
            uploadId: task.id,
            partNumber,
            etag,
          },
          {
            headers: buildHeaders({
              Authorization: `Bearer ${accessToken.value}`,
            }),
          }
        );

        task.uploadedParts.push(partIndex);
        task.uploadedParts.sort((a, b) => a - b);
        
        return; // Success
        
      } catch (error: any) {
        if (attempt === maxRetries - 1) throw error;
        
        await sleep(Math.pow(2, attempt) * 1000);
      }
    }
  };

  const pauseUpload = async (taskId: string) => {
    const task = tasks.value.find(t => t.id === taskId);
    if (!task || task.status !== UploadStatus.UPLOADING) return;

    task.abortController?.abort();
    
    try {
      await axios.post(
        apiUrl(`/upload/${taskId}/pause`),
        {},
        {
          headers: buildHeaders({
            Authorization: `Bearer ${accessToken.value}`,
          }),
        }
      );
    } catch (e) {
      console.error('Failed to pause upload on server:', e);
    }

    task.status = UploadStatus.PAUSED;
  };

  const resumeUpload = async (taskId: string) => {
    const task = tasks.value.find(t => t.id === taskId);
    if (!task || task.status !== UploadStatus.PAUSED) return;

    try {
      const response = await axios.post<{ result: { upload: any; presignedUrls: { [key: number]: string } } }>(
        apiUrl(`/upload/${taskId}/resume`),
        {},
        {
          headers: buildHeaders({
            Authorization: `Bearer ${accessToken.value}`,
          }),
        }
      );

      const { presignedUrls } = response.data.result;
      
      Object.entries(presignedUrls).forEach(([partNumber, url]) => {
        const index = parseInt(partNumber) - 1;
        task.presignedUrls[index] = url;
      });

      task.status = UploadStatus.QUEUED;
      processQueue();
    } catch (error) {
      console.error('Failed to resume upload:', error);
      task.status = UploadStatus.FAILED;
      task.error = 'Failed to resume upload';
    }
  };

  const retryUpload = (taskId: string) => {
    const task = tasks.value.find(t => t.id === taskId);
    if (!task) return;

    task.status = UploadStatus.QUEUED;
    task.error = undefined;
    processQueue();
  };

  const cancelUpload = async (taskId: string) => {
    const task = tasks.value.find(t => t.id === taskId);
    if (!task) return;

    task.abortController?.abort();

    try {
      await axios.post(
        apiUrl(`/upload/${taskId}/cancel`),
        {},
        {
          headers: buildHeaders({
            Authorization: `Bearer ${accessToken.value}`,
          }),
        }
      );
    } catch (e) {
      console.error('Failed to cancel upload:', e);
    }

    task.status = UploadStatus.CANCELLED;
  };

  const removeTask = (taskId: string) => {
    const index = tasks.value.findIndex(t => t.id === taskId);
    if (index !== -1) {
      tasks.value.splice(index, 1);
    }
  };

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  return {
    tasks,
    addFiles,
    pauseUpload,
    resumeUpload,
    retryUpload,
    cancelUpload,
    removeTask,
    loadFromStorage,
  };
};