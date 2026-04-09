import api from './api'
import type { Track } from '@musical-vibe/shared-types'

export const trackService = {
  async getTracks(page = 1, limit = 20): Promise<{ tracks: Track[]; total: number }> {
    const res = await api.get('/api/v1/tracks', { params: { page, limit } })
    return res.data
  },

  async getTrack(id: string): Promise<Track> {
    const res = await api.get(`/api/v1/tracks/${id}`)
    return res.data.track
  },

  async updateTrack(id: string, data: Partial<Pick<Track, 'title' | 'metadata'>>): Promise<Track> {
    const res = await api.patch(`/api/v1/tracks/${id}`, data)
    return res.data.track
  },

  async deleteTrack(id: string): Promise<void> {
    await api.delete(`/api/v1/tracks/${id}`)
  },

  async getDownloadUrl(id: string): Promise<string> {
    const res = await api.get(`/api/v1/tracks/${id}/download`)
    return res.data.url
  },
}
