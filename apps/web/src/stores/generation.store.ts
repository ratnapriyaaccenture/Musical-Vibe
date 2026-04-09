import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { GenerationJob, GenerationParams } from '@musical-vibe/shared-types'
import { generationService } from '@/services/generation.service'

export const useGenerationStore = defineStore('generation', () => {
  const currentJob = ref<GenerationJob | null>(null)
  const uploadedTrackId = ref<string | null>(null)
  const isUploading = ref(false)
  const isGenerating = ref(false)
  const pollingInterval = ref<ReturnType<typeof setInterval> | null>(null)

  async function uploadAudio(blob: Blob): Promise<string> {
    isUploading.value = true
    try {
      const { trackId } = await generationService.uploadAudio(blob)
      uploadedTrackId.value = trackId
      return trackId
    } finally {
      isUploading.value = false
    }
  }

  async function startGeneration(trackId: string, params: GenerationParams) {
    isGenerating.value = true
    const { jobId } = await generationService.startGeneration(trackId, params)
    startPolling(jobId)
    return jobId
  }

  function startPolling(jobId: string) {
    stopPolling()
    pollingInterval.value = setInterval(async () => {
      const job = await generationService.getJobStatus(jobId)
      currentJob.value = job
      if (job.status === 'completed' || job.status === 'failed') {
        stopPolling()
        isGenerating.value = false
      }
    }, 2000)
  }

  function stopPolling() {
    if (pollingInterval.value) {
      clearInterval(pollingInterval.value)
      pollingInterval.value = null
    }
  }

  function reset() {
    stopPolling()
    currentJob.value = null
    uploadedTrackId.value = null
    isUploading.value = false
    isGenerating.value = false
  }

  return {
    currentJob, uploadedTrackId, isUploading, isGenerating,
    uploadAudio, startGeneration, stopPolling, reset,
  }
})
