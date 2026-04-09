import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useAuthStore } from '../stores/auth.store'

vi.mock('../services/auth.service', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    getMe: vi.fn(),
  },
}))

import { authService } from '../services/auth.service'

const mockUser = {
  id: 'user1',
  email: 'test@example.com',
  displayName: 'Test User',
  role: 'user' as const,
  stats: { tracksGenerated: 0, totalStreams: 0, totalRevenue: 0 },
  emailVerified: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

beforeEach(() => {
  setActivePinia(createPinia())
  localStorage.clear()
  vi.clearAllMocks()
})

// ─── Initial State ────────────────────────────────────────────────────────────

describe('auth store — initial state', () => {
  it('starts with no user', () => {
    const store = useAuthStore()
    expect(store.user).toBeNull()
  })

  it('starts with no access token', () => {
    const store = useAuthStore()
    expect(store.accessToken).toBeNull()
  })

  it('isAuthenticated is false initially', () => {
    const store = useAuthStore()
    expect(store.isAuthenticated).toBe(false)
  })

  it('loading is false initially', () => {
    const store = useAuthStore()
    expect(store.loading).toBe(false)
  })

  it('reads token from localStorage on init', () => {
    localStorage.setItem('mv_access_token', 'stored-token')
    const store = useAuthStore()
    expect(store.accessToken).toBe('stored-token')
  })
})

// ─── Login ────────────────────────────────────────────────────────────────────

describe('auth store — login()', () => {
  it('sets user and token on successful login', async () => {
    vi.mocked(authService.login).mockResolvedValueOnce({ user: mockUser, accessToken: 'token123' })
    const store = useAuthStore()
    await store.login('test@example.com', 'password')
    expect(store.user).toEqual(mockUser)
    expect(store.accessToken).toBe('token123')
  })

  it('stores token in localStorage on login', async () => {
    vi.mocked(authService.login).mockResolvedValueOnce({ user: mockUser, accessToken: 'token123' })
    const store = useAuthStore()
    await store.login('test@example.com', 'password')
    expect(localStorage.getItem('mv_access_token')).toBe('token123')
  })

  it('isAuthenticated becomes true after login', async () => {
    vi.mocked(authService.login).mockResolvedValueOnce({ user: mockUser, accessToken: 'token123' })
    const store = useAuthStore()
    await store.login('test@example.com', 'password')
    expect(store.isAuthenticated).toBe(true)
  })

  it('sets error and re-throws on failed login', async () => {
    vi.mocked(authService.login).mockRejectedValueOnce(new Error('Invalid credentials'))
    const store = useAuthStore()
    await expect(store.login('bad@example.com', 'wrong')).rejects.toThrow()
    expect(store.error).toBe('Invalid credentials')
  })

  it('loading is true during login and false after', async () => {
    let capturedLoading: boolean | undefined
    vi.mocked(authService.login).mockImplementationOnce(async () => {
      capturedLoading = useAuthStore().loading
      return { user: mockUser, accessToken: 'tok' }
    })
    const store = useAuthStore()
    await store.login('test@example.com', 'password')
    expect(capturedLoading).toBe(true)
    expect(store.loading).toBe(false)
  })

  it('loading is false even when login throws', async () => {
    vi.mocked(authService.login).mockRejectedValueOnce(new Error('fail'))
    const store = useAuthStore()
    try { await store.login('a@b.com', 'pass') } catch {}
    expect(store.loading).toBe(false)
  })
})

// ─── Register ─────────────────────────────────────────────────────────────────

describe('auth store — register()', () => {
  it('sets user and token on successful registration', async () => {
    vi.mocked(authService.register).mockResolvedValueOnce({ user: mockUser, accessToken: 'newtoken' })
    const store = useAuthStore()
    await store.register('new@example.com', 'Password123', 'New User')
    expect(store.user).toEqual(mockUser)
    expect(store.accessToken).toBe('newtoken')
    expect(localStorage.getItem('mv_access_token')).toBe('newtoken')
  })

  it('sets error on failed registration', async () => {
    vi.mocked(authService.register).mockRejectedValueOnce(new Error('Email taken'))
    const store = useAuthStore()
    await expect(store.register('taken@example.com', 'pass', 'User')).rejects.toThrow()
    expect(store.error).toBe('Email taken')
  })
})

// ─── Logout ───────────────────────────────────────────────────────────────────

describe('auth store — logout()', () => {
  it('clears user, token and localStorage', async () => {
    vi.mocked(authService.login).mockResolvedValueOnce({ user: mockUser, accessToken: 'tok' })
    const store = useAuthStore()
    await store.login('test@example.com', 'password')
    store.logout()
    expect(store.user).toBeNull()
    expect(store.accessToken).toBeNull()
    expect(localStorage.getItem('mv_access_token')).toBeNull()
  })

  it('isAuthenticated is false after logout', async () => {
    vi.mocked(authService.login).mockResolvedValueOnce({ user: mockUser, accessToken: 'tok' })
    const store = useAuthStore()
    await store.login('test@example.com', 'password')
    store.logout()
    expect(store.isAuthenticated).toBe(false)
  })
})

// ─── fetchMe ──────────────────────────────────────────────────────────────────

describe('auth store — fetchMe()', () => {
  it('sets user from API response', async () => {
    vi.mocked(authService.getMe).mockResolvedValueOnce(mockUser)
    const store = useAuthStore()
    store.accessToken = 'some-token'
    await store.fetchMe()
    expect(store.user).toEqual(mockUser)
  })

  it('does nothing when no access token is present', async () => {
    const store = useAuthStore()
    await store.fetchMe()
    expect(authService.getMe).not.toHaveBeenCalled()
  })

  it('calls logout on fetch failure', async () => {
    vi.mocked(authService.getMe).mockRejectedValueOnce(new Error('401'))
    const store = useAuthStore()
    store.accessToken = 'expired-token'
    store.user = mockUser
    await store.fetchMe()
    expect(store.user).toBeNull()
    expect(store.accessToken).toBeNull()
  })
})
