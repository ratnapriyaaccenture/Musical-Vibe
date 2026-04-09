import api from './api'
import type { GenerationJob, GenerationParams } from '@musical-vibe/shared-types'

export const generationService = {
  async uploadAudio(blob: Blob): Promise<{ trackId: string }> {
    const formData = new FormData()
    formData.append('audio', blob, 'recording.webm')
    const res = await api.post('/api/v1/generation/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async startGeneration(trackId: string, params: GenerationParams): Promise<{ jobId: string }> {
    const res = await api.post('/api/v1/generation/generate', { trackId, params })
    return res.data
  },

  async getJobStatus(jobId: string): Promise<GenerationJob> {
    const res = await api.get(`/api/v1/generation/jobs/${jobId}`)
    return res.data.job
  },

  async cancelJob(jobId: string): Promise<void> {
    await api.post(`/api/v1/generation/jobs/${jobId}/cancel`)
  },
}
