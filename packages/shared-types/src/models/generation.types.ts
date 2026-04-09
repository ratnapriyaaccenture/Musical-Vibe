import type { MusicGenre, MusicMood, MusicTempo } from './track.types'

export type GenerationJobStatus =
  | 'queued'
  | 'processing'
  | 'post_processing'
  | 'completed'
  | 'failed'

export interface GenerationParams {
  genre: MusicGenre
  mood: MusicMood[]
  tempo: MusicTempo
  style: 'acoustic' | 'electronic' | 'orchestral' | 'hybrid'
  energy: number       // 0-100
  customPrompt?: string
}

export interface GenerationJob {
  id: string
  trackId: string
  userId: string
  status: GenerationJobStatus
  progress: number     // 0-100
  params: GenerationParams
  errorMessage?: string
  startedAt?: string
  completedAt?: string
  createdAt: string
}
