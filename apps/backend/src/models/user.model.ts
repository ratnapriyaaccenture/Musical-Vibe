import mongoose, { Document, Schema } from 'mongoose'

export interface IUser extends Document {
  email: string
  passwordHash: string
  displayName: string
  avatarUrl?: string
  role: 'user' | 'admin'
  stripeCustomerId?: string
  emailVerified: boolean
  stats: {
    tracksGenerated: number
    totalStreams: number
    totalRevenue: number
  }
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    email:            { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash:     { type: String, required: true },
    displayName:      { type: String, required: true, trim: true },
    avatarUrl:        { type: String },
    role:             { type: String, enum: ['user', 'admin'], default: 'user' },
    stripeCustomerId: { type: String },
    emailVerified:    { type: Boolean, default: false },
    stats: {
      tracksGenerated: { type: Number, default: 0 },
      totalStreams:     { type: Number, default: 0 },
      totalRevenue:     { type: Number, default: 0 },
    },
  },
  { timestamps: true }
)

UserSchema.index({ email: 1 })

export const User = mongoose.model<IUser>('User', UserSchema)
