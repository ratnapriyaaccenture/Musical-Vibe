export type OTTPlatform =
  | 'spotify'
  | 'apple_music'
  | 'youtube_music'
  | 'amazon_music'
  | 'tidal'
  | 'deezer'
  | 'pandora'
  | 'soundcloud'

export type PlatformStatus = 'pending' | 'submitted' | 'live' | 'rejected' | 'taken_down'

export interface PlatformDistribution {
  platform: OTTPlatform
  status: PlatformStatus
  platformTrackId?: string
  platformUrl?: string
  submittedAt?: string
  liveAt?: string
  rejectionReason?: string
}

export interface Distribution {
  id: string
  userId: string
  trackId: string
  platforms: PlatformDistribution[]
  releaseDate: string
  label?: string
  copyrightYear: number
  explicit: boolean
  totalEarnings: number
  createdAt: string
  updatedAt: string
}

export const PLATFORM_NAMES: Record<OTTPlatform, string> = {
  spotify: 'Spotify',
  apple_music: 'Apple Music',
  youtube_music: 'YouTube Music',
  amazon_music: 'Amazon Music',
  tidal: 'Tidal',
  deezer: 'Deezer',
  pandora: 'Pandora',
  soundcloud: 'SoundCloud',
}
