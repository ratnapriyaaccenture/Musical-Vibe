import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useTrackStore } from '../stores/track.store'

vi.mock('../services/track.service', () => ({
  trackService: {
    getTracks: vi.fn(),
    getTrack: vi.fn(),
    deleteTrack: vi.fn(),
    getDownloadUrl: vi.fn(),
  },
}))

import { trackService } from '../services/track.service'

const makeTrack = (id: string, overrides = {}): any => ({
  id,
  userId: 'user1',
  title: `Track ${id}`,
  artistName: 'Artist',
  status: 'ready',
  metadata: { genre: 'pop', mood: ['happy'], tempo: 'medium', tags: [] },
  isPublic: false,
  isDistributed: false,
  downloadCount: 0,
  streamCount: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
})

beforeEach(() => {
  setActivePinia(createPinia())
  vi.clearAllMocks()
})

// ─── Initial State ────────────────────────────────────────────────────────────

describe('track store — initial state', () => {
  it('tracks is empty array', () => {
    expect(useTrackStore().tracks).toEqual([])
  })

  it('currentTrack is null', () => {
    expect(useTrackStore().currentTrack).toBeNull()
  })

  it('loading is false', () => {
    expect(useTrackStore().loading).toBe(false)
  })

  it('totalCount is 0', () => {
    expect(useTrackStore().totalCount).toBe(0)
  })
})

// ─── fetchTracks ──────────────────────────────────────────────────────────────

describe('track store — fetchTracks()', () => {
  it('populates tracks and totalCount', async () => {
    vi.mocked(trackService.getTracks).mockResolvedValueOnce({
      tracks: [makeTrack('1'), makeTrack('2')],
      total: 2,
      page: 1,
      pages: 1,
    })
    const store = useTrackStore()
    await store.fetchTracks()
    expect(store.tracks).toHaveLength(2)
    expect(store.totalCount).toBe(2)
  })

  it('passes page and limit to service', async () => {
    vi.mocked(trackService.getTracks).mockResolvedValueOnce({ tracks: [], total: 0, page: 2, pages: 0 })
    const store = useTrackStore()
    await store.fetchTracks(2, 10)
    expect(trackService.getTracks).toHaveBeenCalledWith(2, 10)
  })

  it('sets error message on failure', async () => {
    vi.mocked(trackService.getTracks).mockRejectedValueOnce(new Error('Network error'))
    const store = useTrackStore()
    await store.fetchTracks()
    expect(store.error).toBe('Network error')
  })

  it('loading is false after successful fetch', async () => {
    vi.mocked(trackService.getTracks).mockResolvedValueOnce({ tracks: [], total: 0, page: 1, pages: 0 })
    const store = useTrackStore()
    await store.fetchTracks()
    expect(store.loading).toBe(false)
  })

  it('loading is false after failed fetch', async () => {
    vi.mocked(trackService.getTracks).mockRejectedValueOnce(new Error('fail'))
    const store = useTrackStore()
    await store.fetchTracks()
    expect(store.loading).toBe(false)
  })
})

// ─── fetchTrack ───────────────────────────────────────────────────────────────

describe('track store — fetchTrack()', () => {
  it('sets currentTrack with fetched track', async () => {
    const track = makeTrack('abc')
    vi.mocked(trackService.getTrack).mockResolvedValueOnce(track)
    const store = useTrackStore()
    await store.fetchTrack('abc')
    expect(store.currentTrack).toEqual(track)
  })
})

// ─── deleteTrack ──────────────────────────────────────────────────────────────

describe('track store — deleteTrack()', () => {
  it('removes track from list after deletion', async () => {
    vi.mocked(trackService.deleteTrack).mockResolvedValueOnce(undefined)
    const store = useTrackStore()
    store.tracks = [makeTrack('1'), makeTrack('2'), makeTrack('3')]
    await store.deleteTrack('2')
    expect(store.tracks).toHaveLength(2)
    expect(store.tracks.find(t => t.id === '2')).toBeUndefined()
  })

  it('keeps other tracks when deleting one', async () => {
    vi.mocked(trackService.deleteTrack).mockResolvedValueOnce(undefined)
    const store = useTrackStore()
    store.tracks = [makeTrack('1'), makeTrack('2')]
    await store.deleteTrack('1')
    expect(store.tracks[0].id).toBe('2')
  })
})

// ─── addTrack ─────────────────────────────────────────────────────────────────

describe('track store — addTrack()', () => {
  it('prepends new track to tracks list', () => {
    const store = useTrackStore()
    store.tracks = [makeTrack('old')]
    store.addTrack(makeTrack('new'))
    expect(store.tracks[0].id).toBe('new')
    expect(store.tracks).toHaveLength(2)
  })

  it('increments totalCount', () => {
    const store = useTrackStore()
    store.totalCount = 5
    store.addTrack(makeTrack('x'))
    expect(store.totalCount).toBe(6)
  })
})

// ─── updateTrack ──────────────────────────────────────────────────────────────

describe('track store — updateTrack()', () => {
  it('updates track in list by id', () => {
    const store = useTrackStore()
    store.tracks = [makeTrack('1', { title: 'Old' }), makeTrack('2')]
    store.updateTrack(makeTrack('1', { title: 'New' }))
    expect(store.tracks[0].title).toBe('New')
  })

  it('updates currentTrack if it matches', () => {
    const store = useTrackStore()
    store.currentTrack = makeTrack('1', { title: 'Old' })
    store.updateTrack(makeTrack('1', { title: 'Updated' }))
    expect(store.currentTrack!.title).toBe('Updated')
  })

  it('does not change currentTrack if id does not match', () => {
    const store = useTrackStore()
    store.currentTrack = makeTrack('1', { title: 'Mine' })
    store.updateTrack(makeTrack('2', { title: 'Different' }))
    expect(store.currentTrack!.title).toBe('Mine')
  })

  it('does nothing for non-existent track id', () => {
    const store = useTrackStore()
    store.tracks = [makeTrack('1')]
    store.updateTrack(makeTrack('999', { title: 'Ghost' }))
    expect(store.tracks[0].title).toBe('Track 1')
  })
})

// ─── getDownloadUrl ───────────────────────────────────────────────────────────

describe('track store — getDownloadUrl()', () => {
  it('returns download URL from service', async () => {
    vi.mocked(trackService.getDownloadUrl).mockResolvedValueOnce('https://cdn.example.com/track.mp3')
    const store = useTrackStore()
    const url = await store.getDownloadUrl('track1')
    expect(url).toBe('https://cdn.example.com/track.mp3')
  })
})
