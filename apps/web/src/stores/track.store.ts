import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Track } from '@musical-vibe/shared-types'
import { trackService } from '@/services/track.service'

export const useTrackStore = defineStore('track', () => {
  const tracks = ref<Track[]>([])
  const currentTrack = ref<Track | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const totalCount = ref(0)

  async function fetchTracks(page = 1, limit = 20) {
    loading.value = true
    error.value = null
    try {
      const result = await trackService.getTracks(page, limit)
      tracks.value = result.tracks
      totalCount.value = result.total
    } catch (err: any) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  async function fetchTrack(id: string) {
    loading.value = true
    try {
      currentTrack.value = await trackService.getTrack(id)
    } finally {
      loading.value = false
    }
  }

  async function deleteTrack(id: string) {
    await trackService.deleteTrack(id)
    tracks.value = tracks.value.filter((t) => t.id !== id)
  }

  async function getDownloadUrl(id: string): Promise<string> {
    return trackService.getDownloadUrl(id)
  }

  function addTrack(track: Track) {
    tracks.value.unshift(track)
    totalCount.value++
  }

  function updateTrack(updated: Track) {
    const idx = tracks.value.findIndex((t) => t.id === updated.id)
    if (idx !== -1) tracks.value[idx] = updated
    if (currentTrack.value?.id === updated.id) currentTrack.value = updated
  }

  return {
    tracks, currentTrack, loading, error, totalCount,
    fetchTracks, fetchTrack, deleteTrack, getDownloadUrl, addTrack, updateTrack,
  }
})
