import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, AuthTokens } from '@musical-vibe/shared-types'
import { authService } from '@/services/auth.service'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(localStorage.getItem('mv_access_token'))
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!accessToken.value && !!user.value)

  async function login(email: string, password: string) {
    loading.value = true
    error.value = null
    try {
      const { user: u, accessToken: token } = await authService.login(email, password)
      user.value = u
      accessToken.value = token
      localStorage.setItem('mv_access_token', token)
    } catch (err: any) {
      error.value = err.message ?? 'Login failed'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function register(email: string, password: string, displayName: string) {
    loading.value = true
    error.value = null
    try {
      const { user: u, accessToken: token } = await authService.register(email, password, displayName)
      user.value = u
      accessToken.value = token
      localStorage.setItem('mv_access_token', token)
    } catch (err: any) {
      error.value = err.message ?? 'Registration failed'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchMe() {
    if (!accessToken.value) return
    try {
      user.value = await authService.getMe()
    } catch {
      logout()
    }
  }

  function logout() {
    user.value = null
    accessToken.value = null
    localStorage.removeItem('mv_access_token')
  }

  return { user, accessToken, loading, error, isAuthenticated, login, register, fetchMe, logout }
})
