import api from './api'
import type { User } from '@musical-vibe/shared-types'

export const authService = {
  async login(email: string, password: string): Promise<{ user: User; accessToken: string }> {
    const res = await api.post('/api/v1/auth/login', { email, password })
    return res.data
  },

  async register(email: string, password: string, displayName: string): Promise<{ user: User; accessToken: string }> {
    const res = await api.post('/api/v1/auth/register', { email, password, displayName })
    return res.data
  },

  async getMe(): Promise<User> {
    const res = await api.get('/api/v1/auth/me')
    return res.data.user
  },

  async logout(): Promise<void> {
    await api.post('/api/v1/auth/logout')
  },
}
