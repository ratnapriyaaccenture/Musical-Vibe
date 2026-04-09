import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useGenerationStore } from '../stores/generation.store'

vi.mock('../services/generation.service', () => ({
  generationService: {
    uploadAudio: vi.fn(),
    startGeneration: vi.fn(),
    getJobStatus: vi.fn(),
  },
}))

import { generationService } from '../services/generation.service'

const mockParams = {
  genre: 'pop' as const,
  mood: ['happy' as const],
  tempo: 'fast' as const,
  style: 'upbeat',
  energy: 80,
}

const mockJob = (status = 'queued', progress = 0) => ({
  id: 'job1',
  trackId: 'track1',
  userId: 'user1',
  status: status as any,
  progress,
  params: mockParams,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

beforeEach(() => {
  setActivePinia(createPinia())
  vi.clearAllMocks()
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

// ─── Initial State ────────────────────────────────────────────────────────────

describe('generation store — initial state', () => {
  it('has null currentJob', () => {
    expect(useGenerationStore().currentJob).toBeNull()
  })

  it('has null uploadedTrackId', () => {
    expect(useGenerationStore().uploadedTrackId).toBeNull()
  })

  it('isUploading is false', () => {
    expect(useGenerationStore().isUploading).toBe(false)
  })

  it('isGenerating is false', () => {
    expect(useGenerationStore().isGenerating).toBe(false)
  })
})

// ─── uploadAudio ──────────────────────────────────────────────────────────────

describe('generation store — uploadAudio()', () => {
  it('returns trackId and stores it', async () => {
    vi.mocked(generationService.uploadAudio).mockResolvedValueOnce({ trackId: 'track-abc' })
    const store = useGenerationStore()
    const id = await store.uploadAudio(new Blob(['audio']))
    expect(id).toBe('track-abc')
    expect(store.uploadedTrackId).toBe('track-abc')
  })

  it('sets isUploading true during upload and false after', async () => {
    let wasTrueWhileUploading = false
    vi.mocked(generationService.uploadAudio).mockImplementationOnce(async () => {
      wasTrueWhileUploading = useGenerationStore().isUploading
      return { trackId: 't1' }
    })
    const store = useGenerationStore()
    await store.uploadAudio(new Blob())
    expect(wasTrueWhileUploading).toBe(true)
    expect(store.isUploading).toBe(false)
  })

  it('sets isUploading false even on upload error', async () => {
    vi.mocked(generationService.uploadAudio).mockRejectedValueOnce(new Error('upload failed'))
    const store = useGenerationStore()
    try { await store.uploadAudio(new Blob()) } catch {}
    expect(store.isUploading).toBe(false)
  })
})

// ─── startGeneration ─────────────────────────────────────────────────────────

describe('generation store — startGeneration()', () => {
  it('returns jobId and sets isGenerating true', async () => {
    vi.mocked(generationService.startGeneration).mockResolvedValueOnce({ jobId: 'job-xyz' })
    vi.mocked(generationService.getJobStatus).mockResolvedValue(mockJob('processing', 30))
    const store = useGenerationStore()
    const id = await store.startGeneration('track1', mockParams)
    expect(id).toBe('job-xyz')
    expect(store.isGenerating).toBe(true)
  })

  it('starts polling for job status', async () => {
    vi.mocked(generationService.startGeneration).mockResolvedValueOnce({ jobId: 'job1' })
    vi.mocked(generationService.getJobStatus).mockResolvedValue(mockJob('processing', 50))
    const store = useGenerationStore()
    await store.startGeneration('track1', mockParams)
    await vi.advanceTimersByTimeAsync(2000)
    expect(generationService.getJobStatus).toHaveBeenCalledWith('job1')
    expect(store.currentJob).not.toBeNull()
  })

  it('stops polling when job completes', async () => {
    vi.mocked(generationService.startGeneration).mockResolvedValueOnce({ jobId: 'job1' })
    vi.mocked(generationService.getJobStatus).mockResolvedValue(mockJob('completed', 100))
    const store = useGenerationStore()
    await store.startGeneration('track1', mockParams)
    await vi.advanceTimersByTimeAsync(2000)
    expect(store.isGenerating).toBe(false)
  })

  it('stops polling when job fails', async () => {
    vi.mocked(generationService.startGeneration).mockResolvedValueOnce({ jobId: 'job1' })
    vi.mocked(generationService.getJobStatus).mockResolvedValue(mockJob('failed', 0))
    const store = useGenerationStore()
    await store.startGeneration('track1', mockParams)
    await vi.advanceTimersByTimeAsync(2000)
    expect(store.isGenerating).toBe(false)
  })
})

// ─── reset ────────────────────────────────────────────────────────────────────

describe('generation store — reset()', () => {
  it('clears all state', async () => {
    vi.mocked(generationService.startGeneration).mockResolvedValueOnce({ jobId: 'job1' })
    vi.mocked(generationService.getJobStatus).mockResolvedValue(mockJob('processing', 30))
    const store = useGenerationStore()
    await store.startGeneration('track1', mockParams)
    store.reset()
    expect(store.currentJob).toBeNull()
    expect(store.uploadedTrackId).toBeNull()
    expect(store.isUploading).toBe(false)
    expect(store.isGenerating).toBe(false)
  })

  it('stops active polling interval on reset', async () => {
    vi.mocked(generationService.startGeneration).mockResolvedValueOnce({ jobId: 'job1' })
    vi.mocked(generationService.getJobStatus).mockResolvedValue(mockJob('processing', 30))
    const store = useGenerationStore()
    await store.startGeneration('track1', mockParams)
    store.reset()
    const callCount = vi.mocked(generationService.getJobStatus).mock.calls.length
    await vi.advanceTimersByTimeAsync(4000)
    expect(vi.mocked(generationService.getJobStatus).mock.calls.length).toBe(callCount)
  })
})
