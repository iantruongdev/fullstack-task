import { defineStore } from 'pinia';
import { UploadStatus, type IUploadTask } from '@/models/upload';

export const useUploadStore = defineStore('upload', {
  state: () => ({
    tasks: [] as IUploadTask[],
    maxConcurrent: 3,
    chunkSize: 5 * 1024 * 1024, // 5MB
  }),
  
  getters: {
    queuedTasks: (state) => state.tasks.filter(t => t.status === UploadStatus.QUEUED),
    uploadingTasks: (state) => state.tasks.filter(t => t.status === UploadStatus.UPLOADING),
    completedTasks: (state) => state.tasks.filter(t => t.status === UploadStatus.COMPLETED),
    failedTasks: (state) => state.tasks.filter(t => t.status === UploadStatus.FAILED),
    pausedTasks: (state) => state.tasks.filter(t => t.status === UploadStatus.PAUSED),
  },
});