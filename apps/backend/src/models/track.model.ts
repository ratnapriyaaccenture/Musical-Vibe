import mongoose, { Document, Schema } from 'mongoose'

export interface ITrack extends Document {
  userId: mongoose.Types.ObjectId
  title: string
  artistName: string
  status: 'recording' | 'queued' | 'generating' | 'processing' | 'ready' | 'failed'
  sourceAudio?: {
    storageKey: string
    durationSeconds: number
    mimeType: string
    sizeBytes: number
  }
  generatedAudio?: {
    mp3Key: string
    flacKey?: string
    wavKey?: string
    durationSeconds: number
    bpm: number
    key: string
  }
  metadata: {
    genre: string
    mood: string[]
    tempo: string
    tags: string[]
    isrc?: string
  }
  coverArtKey?: string
  waveformData?: number[]
  isPublic: boolean
  isDistributed: boolean
  downloadCount: number
  streamCount: number
  createdAt: Date
  updatedAt: Date
}

const TrackSchema = new Schema<ITrack>(
  {
    userId:       { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title:        { type: String, default: 'Untitled Track', trim: true },
    artistName:   { type: String, default: 'Unknown Artist', trim: true },
    status:       { type: String, enum: ['recording','queued','generating','processing','ready','failed'], default: 'queued' },
    sourceAudio: {
      storageKey:       String,
      durationSeconds:  Number,
      mimeType:         String,
      sizeBytes:        Number,
    },
    generatedAudio: {
      mp3Key:           String,
      flacKey:          String,
      wavKey:           String,
      durationSeconds:  Number,
      bpm:              Number,
      key:              String,
    },
    metadata: {
      genre:   { type: String, default: 'pop' },
      mood:    [String],
      tempo:   { type: String, default: 'medium' },
      tags:    [String],
      isrc:    String,
    },
    coverArtKey:    String,
    waveformData:   [Number],
    isPublic:       { type: Boolean, default: false },
    isDistributed:  { type: Boolean, default: false },
    downloadCount:  { type: Number, default: 0 },
    streamCount:    { type: Number, default: 0 },
  },
  { timestamps: true }
)

TrackSchema.index({ userId: 1, createdAt: -1 })
TrackSchema.index({ status: 1 })

export const Track = mongoose.model<ITrack>('Track', TrackSchema)
