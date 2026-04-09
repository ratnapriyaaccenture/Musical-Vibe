import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { usePlayerStore } from '../stores/player.store'

// Mock Howler — use vi.hoisted so MockHowl is available before vi.mock is executed
const { mockHowl, MockHowl } = vi.hoisted(() => {
  const mockHowl: any = {
    play: vi.fn(),
    pause: vi.fn(),
    stop: vi.fn(),
    unload: vi.fn(),
    seek: vi.fn(),
    volume: vi.fn(),
    duration: vi.fn().mockReturnValue(200),
    on: vi.fn(),
  }
  const MockHowl = vi.fn().mockImplementation((opts: any) => {
    mockHowl._opts = opts
    return mockHowl
  })
  return { mockHowl, MockHowl }
})

vi.mock('howler', () => ({ Howl: MockHowl }))

const makeTrack = (id = 't1'): any => ({
  id,
  title: 'Test Track',
  artistName: 'Artist',
  status: 'ready',
  generatedAudio: { mp3Url: `https://cdn.example.com/${id}.mp3`, durationSeconds: 200, bpm: 120, key: 'C Major' },
  metadata: { genre: 'pop', mood: [], tempo: 'medium', tags: [] },
  userId: 'u1',
  isPublic: false,
  isDistributed: false,
  downloadCount: 0,
  streamCount: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

beforeEach(() => {
  setActivePinia(createPinia())
  vi.clearAllMocks()
  mockHowl.seek.mockReturnValue(0)
})

// ─── Initial State ────────────────────────────────────────────────────────────

describe('player store — initial state', () => {
  it('currentTrack is null', () => {
    expect(usePlayerStore().currentTrack).toBeNull()
  })

  it('isPlaying is false', () => {
    expect(usePlayerStore().isPlaying).toBe(false)
  })

  it('volume is 0.8', () => {
    expect(usePlayerStore().volume).toBe(0.8)
  })

  it('progress is 0', () => {
    expect(usePlayerStore().progress).toBe(0)
  })

  it('currentTime is 0', () => {
    expect(usePlayerStore().currentTime).toBe(0)
  })

  it('duration is 0', () => {
    expect(usePlayerStore().duration).toBe(0)
  })
})

// ─── play() ───────────────────────────────────────────────────────────────────

describe('player store — play()', () => {
  it('sets currentTrack when playing a new track', () => {
    const store = usePlayerStore()
    const track = makeTrack()
    store.play(track)
    expect(store.currentTrack).toEqual(track)
  })

  it('creates a Howl instance and calls play()', () => {
    const store = usePlayerStore()
    store.play(makeTrack())
    expect(MockHowl).toHaveBeenCalledTimes(1)
    expect(mockHowl.play).toHaveBeenCalled()
  })

  it('unloads previous howl when switching tracks', () => {
    const store = usePlayerStore()
    store.play(makeTrack('t1'))
    store.play(makeTrack('t2'))
    expect(mockHowl.unload).toHaveBeenCalledTimes(1)
  })

  it('pauses when same track is playing', () => {
    const store = usePlayerStore()
    const track = makeTrack()
    store.play(track)
    store.isPlaying = true
    store.play(track) // second call — same track
    expect(mockHowl.pause).toHaveBeenCalled()
  })

  it('resumes when same track is paused', () => {
    const store = usePlayerStore()
    const track = makeTrack()
    store.play(track)
    store.isPlaying = false
    store.play(track) // same track, but paused → should resume
    // play called once on first play, once on resume
    expect(mockHowl.play).toHaveBeenCalledTimes(2)
  })
})

// ─── stop() ───────────────────────────────────────────────────────────────────

describe('player store — stop()', () => {
  it('resets playback state', () => {
    const store = usePlayerStore()
    store.play(makeTrack())
    store.isPlaying = true
    store.currentTime = 45
    store.duration = 200
    store.stop()
    expect(store.isPlaying).toBe(false)
    expect(store.currentTime).toBe(0)
    expect(store.duration).toBe(0)
  })

  it('calls howl.unload()', () => {
    const store = usePlayerStore()
    store.play(makeTrack())
    store.stop()
    expect(mockHowl.unload).toHaveBeenCalled()
  })
})

// ─── seek() ───────────────────────────────────────────────────────────────────

describe('player store — seek()', () => {
  it('seeks to correct time based on percent', () => {
    const store = usePlayerStore()
    store.play(makeTrack())
    store.duration = 200
    store.seek(50)
    expect(mockHowl.seek).toHaveBeenCalledWith(100)
    expect(store.currentTime).toBe(100)
  })

  it('does nothing when no howl is loaded', () => {
    const store = usePlayerStore()
    store.seek(50)
    expect(mockHowl.seek).not.toHaveBeenCalled()
  })
})

// ─── setVolume() ──────────────────────────────────────────────────────────────

describe('player store — setVolume()', () => {
  it('updates volume state', () => {
    const store = usePlayerStore()
    store.setVolume(0.5)
    expect(store.volume).toBe(0.5)
  })

  it('calls howl.volume() when howl is active', () => {
    const store = usePlayerStore()
    store.play(makeTrack())
    store.setVolume(0.3)
    expect(mockHowl.volume).toHaveBeenCalledWith(0.3)
  })
})

// ─── progress computed ────────────────────────────────────────────────────────

describe('player store — progress computed', () => {
  it('returns 0 when duration is 0', () => {
    const store = usePlayerStore()
    store.duration = 0
    store.currentTime = 0
    expect(store.progress).toBe(0)
  })

  it('calculates percentage correctly', () => {
    const store = usePlayerStore()
    store.duration = 200
    store.currentTime = 50
    expect(store.progress).toBe(25)
  })

  it('returns 100 at end of track', () => {
    const store = usePlayerStore()
    store.duration = 180
    store.currentTime = 180
    expect(store.progress).toBe(100)
  })
})
