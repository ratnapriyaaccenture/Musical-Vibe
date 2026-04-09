import { aiProviderService } from '../services/ai-provider.service'

// ─── Mock mode (no env vars) ──────────────────────────────────────────────────

describe('aiProviderService (mock mode — no env vars set)', () => {
  beforeEach(() => {
    delete process.env.AI_PROVIDER_API_KEY
    delete process.env.AI_PROVIDER_BASE_URL
  })

  describe('generate()', () => {
    it('returns a mock requestId when no provider is configured', async () => {
      const result = await aiProviderService.generate('Genre: pop. Mood: happy')
      expect(result).toHaveProperty('requestId')
      expect(result.requestId).toMatch(/^mock-/)
    })

    it('requestId is unique on each call', async () => {
      const r1 = await aiProviderService.generate('prompt 1')
      const r2 = await aiProviderService.generate('prompt 2')
      expect(r1.requestId).not.toBe(r2.requestId)
    })

    it('works with an audio source URL', async () => {
      const result = await aiProviderService.generate('pop', 'https://example.com/audio.mp3')
      expect(result.requestId).toMatch(/^mock-/)
    })

    it('works without an audio source URL', async () => {
      const result = await aiProviderService.generate('jazz')
      expect(result.requestId).toMatch(/^mock-/)
    })
  })

  describe('getStatus()', () => {
    it('returns succeeded status for a mock requestId', async () => {
      const status = await aiProviderService.getStatus('mock-12345')
      expect(status.status).toBe('succeeded')
      expect(status.outputUrl).toBeTruthy()
      expect(status.progress).toBe(100)
    })

    it('returns 100 progress for succeeded mock job', async () => {
      const { generate } = aiProviderService
      const { requestId } = await aiProviderService.generate('test')
      const status = await aiProviderService.getStatus(requestId)
      expect(status.progress).toBe(100)
    })
  })
})

// ─── Configured mode ─────────────────────────────────────────────────────────

describe('aiProviderService (configured mode)', () => {
  const mockAxios = jest.fn()

  beforeEach(() => {
    process.env.AI_PROVIDER_API_KEY = 'test-api-key'
    process.env.AI_PROVIDER_BASE_URL = 'https://api.provider.com'
    jest.resetModules()
  })

  afterEach(() => {
    delete process.env.AI_PROVIDER_API_KEY
    delete process.env.AI_PROVIDER_BASE_URL
  })

  it('getStatus returns succeeded for mock- prefixed requestId even when env is set', async () => {
    const status = await aiProviderService.getStatus('mock-abc')
    expect(status.status).toBe('succeeded')
  })
})
