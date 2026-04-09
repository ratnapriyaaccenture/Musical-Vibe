export type UserRole = 'user' | 'admin'

export interface User {
  id: string
  email: string
  displayName: string
  avatarUrl?: string
  role: UserRole
  stripeCustomerId?: string
  emailVerified: boolean
  stats: {
    tracksGenerated: number
    totalStreams: number
    totalRevenue: number
  }
  createdAt: string
  updatedAt: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}
