<template>
  <div class="usd-net-c-uploader">
    <div
      class="usd-net-c-uploader__dropzone"
      @drop.prevent="handleDrop"
      @dragover.prevent
      @click="triggerFileInput"
    >
      <input
        ref="fileInput"
        type="file"
        multiple
        accept="image/*,video/*"
        @change="handleFileSelect"
        style="display: none"
      />
      <i class="ti ti-cloud-upload"></i>
      <p>Drop files here or click to browse</p>
      <span>Images and videos up to 5GB</span>
    </div>

    <div v-if="tasks.length > 0" class="usd-net-c-uploader__tasks">
      <h3>Uploads ({{ tasks.length }})</h3>
      <div v-for="task in tasks" :key="task.id" class="usd-net-c-upload-task">
        <div
          v-if="task.status === UploadStatus.COMPLETED && isImage(task.mimeType)"
          class="usd-net-c-upload-task__preview"
        >
          <img :src="task.s3Url" :alt="task.filename" @error="handleImageError" />
        </div>

        <div class="usd-net-c-upload-task__info">
          <i :class="getStatusIcon(task.status)"></i>
          <div class="usd-net-c-upload-task__details">
            <span class="usd-net-c-upload-task__name">{{
              task.filename.slice(0, 20) + '...'
            }}</span>
            <span class="usd-net-c-upload-task__size">{{ formatFileSize(task.fileSize) }}</span>
          </div>
        </div>

        <div class="usd-net-c-upload-task__progress">
          <div class="usd-net-c-upload-progress-bar">
            <div
              class="usd-net-c-upload-progress-bar__fill"
              :style="{ width: task.progress + '%' }"
              :class="'usd-net-c-upload-progress-bar__fill--' + task.status"
            ></div>
          </div>
          <span class="usd-net-c-upload-task__status">
            {{ getStatusText(task) }}
          </span>
        </div>

        <div class="usd-net-c-upload-task__actions">
          <Button
            v-if="task.status === UploadStatus.COMPLETED && task.s3Url"
            classes="usd-net-c-upload-btn-icon usd-net-c-upload-btn-icon--success"
            @click="copyLink(task)"
            :title="copiedId === task.id ? 'Copied!' : 'Copy link'"
          >
            <i :class="copiedId === task.id ? 'ti ti-check' : 'ti ti-link'"></i>
          </Button>

          <Button
            v-if="task.status === UploadStatus.COMPLETED && task.s3Url"
            classes="usd-net-c-upload-btn-icon"
            @click="openLink(task.s3Url)"
            title="Open in new tab"
          >
            <i class="ti ti-external-link"></i>
          </Button>

          <Button
            v-if="task.status === UploadStatus.UPLOADING"
            classes="usd-net-c-upload-btn-icon"
            @click="pauseUpload(task.id)"
          >
            <i class="ti ti-player-pause"></i>
          </Button>

          <Button
            v-if="task.status === UploadStatus.PAUSED"
            classes="usd-net-c-upload-btn-icon"
            @click="resumeUpload(task.id)"
          >
            <i class="ti ti-player-play"></i>
          </Button>

          <Button
            v-if="task.status === UploadStatus.FAILED"
            classes="usd-net-c-upload-btn-icon"
            @click="retryUpload(task.id)"
          >
            <i class="ti ti-refresh"></i>
          </Button>

          <Button
            v-if="task.status !== UploadStatus.COMPLETED"
            classes="usd-net-c-upload-btn-icon usd-net-c-upload-btn-icon--danger"
            @click="cancelUpload(task.id)"
          >
            <i class="ti ti-x"></i>
          </Button>

          <Button
            v-if="[UploadStatus.COMPLETED, UploadStatus.CANCELLED].includes(task.status)"
            classes="usd-net-c-upload-btn-icon"
            @click="removeTask(task.id)"
          >
            <i class="ti ti-trash"></i>
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Button from '@/components/button.vue'
import { ref, onMounted } from 'vue'
import { useUpload } from '@/composables/useUpload'
import { storeToRefs } from 'pinia'
import { useUploadStore } from '@/stores/upload'
import type { IUploadTask } from '@/models/upload'
import { UploadStatus } from '@/models/upload'

const uploadStore = useUploadStore()
const { tasks } = storeToRefs(uploadStore)
const {
  addFiles,
  pauseUpload,
  resumeUpload,
  retryUpload,
  cancelUpload,
  removeTask,
  loadFromStorage,
} = useUpload()

const fileInput = ref<HTMLInputElement | null>(null)
const copiedId = ref<string | null>(null)

onMounted(() => {
  loadFromStorage()
})

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    addFiles(Array.from(target.files))
    target.value = ''
  }
}

const handleDrop = (event: DragEvent) => {
  if (event.dataTransfer?.files) {
    addFiles(Array.from(event.dataTransfer.files))
  }
}

const isImage = (mimeType: string) => {
  return mimeType.startsWith('image/')
}

const copyLink = async (task: IUploadTask) => {
  if (!task.s3Url) return

  try {
    await navigator.clipboard.writeText(task.s3Url)
    copiedId.value = task.id
    setTimeout(() => {
      copiedId.value = null
    }, 2000)
  } catch (err) {
    console.error('Failed to copy:', err)
    const textarea = document.createElement('textarea')
    textarea.value = task.s3Url
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
  }
}

const openLink = (url: string) => {
  window.open(url, '_blank')
}

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.display = 'none'
}

const getStatusIcon = (status: string) => {
  const icons = {
    queued: 'ti ti-clock',
    uploading: 'ti ti-loader-2 rotating',
    paused: 'ti ti-player-pause',
    completed: 'ti ti-circle-check',
    failed: 'ti ti-alert-circle',
    cancelled: 'ti ti-ban',
  }
  return icons[status as keyof typeof icons] || 'ti ti-file'
}

const getStatusText = (task: IUploadTask) => {
  switch (task.status) {
    case UploadStatus.COMPLETED:
      return 'Completed'
    case UploadStatus.FAILED:
      return 'Failed'
    case UploadStatus.CANCELLED:
      return 'Cancelled'
    case UploadStatus.PAUSED:
      return `Paused at ${task.progress}%`
    case UploadStatus.QUEUED:
      return 'Waiting...'
    default:
      return `${task.progress}% (${task.uploadedParts.length}/${task.totalParts} parts)`
  }
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}
</script>

<style lang="scss" scoped>
.usd-net-c-uploader {
  padding: 2rem;
  &__dropzone {
    border: 0.2rem dashed rgb(var(--p1));
    border-radius: 0.8rem;
    padding: 3rem;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      border-color: rgb(var(--s1));
      background: rgb(var(--p1), 0.3);
    }

    i {
      font-size: 4rem;
      color: rgb(var(--p1));
    }

    p {
      margin: 1rem 0 0.5rem;
      font-size: 1.2rem;
      font-weight: 500;
    }

    span {
      color: rgb(var(--p1));
      font-size: 0.9rem;
    }
  }

  &__tasks {
    margin-top: 2rem;

    h3 {
      margin-bottom: 1rem;
    }
  }
}

.usd-net-c-upload-task {
  display: flex;
  align-items: center;
  gap: 2rem;
  padding: 1rem;
  border: 0.1rem solid rgb(var(--p1));
  border-radius: 0.8rem;
  margin-bottom: 0.5rem;
  transition: all 0.2s;

  &:hover {
    box-shadow: 0 0.2rem 0.8rem rgba(0, 0, 0, 0.1);
  }

  &__preview {
    flex-shrink: 0;
    width: 8rem;
    height: 8rem;
    border-radius: 0.4rem;
    overflow: hidden;
    background: rgb(var(--p1), 0.1);
    @include alignJustifyCenter;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-width: 10rem;

    i {
      font-size: 1.5rem;
      color: rgb(var(--p1));
    }
  }

  &__details {
    @include displayFlex;
    flex-direction: column;
    overflow: hidden;
  }

  &__name {
    font-weight: 500;
    font-size: 1.2rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__size {
    font-size: 1.2rem;
    color: rgb(var(--p1));
  }

  &__url {
    font-size: 1rem;
    color: rgb(var(--p1));
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 30rem;
    margin-top: 0.25rem;
  }

  &__progress {
    flex: 1;
    min-width: 16rem;
  }

  &__status {
    font-size: 1.2rem;
    color: rgb(var(--n1));
  }

  &__actions {
    @include displayFlex;
    gap: 0.5rem;
    font-size: 1.2rem;
    flex-shrink: 0;
  }
}

.usd-net-c-upload-progress-bar {
  height: 0.8rem;
  background: rgb(var(--p1));
  border-radius: 0.4rem;
  overflow: hidden;
  margin-bottom: 0.25rem;

  &__fill {
    height: 100%;
    transition: width 0.3s;

    &--uploading {
      background: rgb(var(--s3));
    }
    &--completed {
      background: rgb(var(--s1));
    }
    &--failed {
      background: rgb(var(--s2));
    }
    &--paused {
      background: rgb(var(--p2));
    }
    &--queued {
      background: rgb(var(--n6));
    }
  }
}

.usd-net-c-upload-btn-icon {
  @include alignJustifyCenter;
  @include buttonCircleSlide;
  border: 0.1rem solid rgb(var(--p1));
  border-radius: 50%;
  width: 3.2rem;
  height: 3.2rem;
  cursor: pointer;
  transition: all 0.2s;
  color: rgb(var(--n1));

  &:hover {
    transform: scale(1.1);
  }

  &--danger:hover {
    background: rgb(var(--s2), 0.1);
    border-color: rgb(var(--s2));
    color: rgb(var(--s2));
  }

  &--success:hover {
    background: rgb(var(--s1), 0.1);
    border-color: rgb(var(--s1));
    color: rgb(var(--s1));
  }

  i {
    font-size: 1.2rem;
  }
}

.rotating {
  animation: rotate 1s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
