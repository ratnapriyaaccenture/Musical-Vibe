export type TrackStatus =
  | 'recording'
  | 'queued'
  | 'generating'
  | 'processing'
  | 'ready'
  | 'failed'

export type MusicGenre =
  | 'pop' | 'rock' | 'jazz' | 'classical' | 'hip-hop'
  | 'electronic' | 'r&b' | 'country' | 'lo-fi' | 'ambient'
  | 'metal' | 'indie' | 'folk' | 'blues'

export type MusicMood =
  | 'happy' | 'sad' | 'energetic' | 'calm' | 'romantic'
  | 'epic' | 'mysterious' | 'dark' | 'uplifting' | 'melancholic'

export type MusicTempo = 'slow' | 'medium' | 'fast'

export interface Track {
  id: string
  userId: string
  title: string
  artistName: string
  status: TrackStatus

  sourceAudio?: {
    durationSeconds: number
    mimeType: string
    sizeBytes: number
  }

  generatedAudio?: {
    mp3Url: string
    flacUrl?: string
    wavUrl?: string
    durationSeconds: number
    bpm: number
    key: string
  }

  metadata: {
    genre: MusicGenre
    mood: MusicMood[]
    tempo: MusicTempo
    tags: string[]
    isrc?: string
  }

  coverArtUrl?: string
  waveformData?: number[]

  downloadCount: number
  streamCount: number

  isPublic: boolean
  isDistributed: boolean

  createdAt: string
  updatedAt: string
}
