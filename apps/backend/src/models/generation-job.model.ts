import mongoose, { Document, Schema } from 'mongoose'

export interface IGenerationJob extends Document {
  userId: mongoose.Types.ObjectId
  trackId: mongoose.Types.ObjectId
  status: 'queued' | 'processing' | 'post_processing' | 'completed' | 'failed'
  progress: number
  params: Record<string, unknown>
  prompt?: string
  aiProvider?: string
  aiRequestId?: string
  resultStorageKey?: string
  errorMessage?: string
  retryCount: number
  startedAt?: Date
  completedAt?: Date
  createdAt: Date
}

const GenerationJobSchema = new Schema<IGenerationJob>(
  {
    userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
    trackId:   { type: Schema.Types.ObjectId, ref: 'Track', required: true },
    status:    { type: String, enum: ['queued','processing','post_processing','completed','failed'], default: 'queued' },
    progress:  { type: Number, default: 0, min: 0, max: 100 },
    params:    { type: Schema.Types.Mixed, default: {} },
    prompt:    String,
    aiProvider:       String,
    aiRequestId:      String,
    resultStorageKey: String,
    errorMessage:     String,
    retryCount:       { type: Number, default: 0 },
    startedAt:        Date,
    completedAt:      Date,
  },
  { timestamps: true }
)

GenerationJobSchema.index({ trackId: 1 })
GenerationJobSchema.index({ userId: 1, status: 1 })

export const GenerationJob = mongoose.model<IGenerationJob>('GenerationJob', GenerationJobSchema)
