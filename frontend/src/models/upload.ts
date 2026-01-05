
export enum UploadStatus {
  QUEUED = 'queued',
  UPLOADING = 'uploading',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export interface IUploadTask {
  id: string;
  file: File;
  filename: string;
  fileSize: number;
  mimeType: string;
  status: UploadStatus;
  progress: number;
  uploadedParts: number[];
  totalParts: number;
  presignedUrls: string[];
  s3UploadId?: string;
  s3Url?: string;
  error?: string;
  retryCount: number;
  abortController?: AbortController;
  createdAt: Date;
}

export interface IInitUploadResponse {
  upload: {
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    fileSize: number;
    totalParts: number;
    s3Key: string;
    s3UploadId: string;
    status: UploadStatus;
  };
  presignedUrls: string[];
}

export interface IUploadProgress {
  uploadId: string;
  partNumber: number;
  loaded: number;
  total: number;
}