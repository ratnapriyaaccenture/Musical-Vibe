import axios from 'axios'

/**
 * AI Music Provider Adapter
 *
 * Replace the mock implementation below with calls to your chosen provider:
 * - Suno AI:    https://suno.ai/api
 * - Udio:       https://www.udio.com/api
 * - Replicate:  https://replicate.com/models (musicgen, audioldm2, etc.)
 * - Custom:     Your own fine-tuned model endpoint
 */
export const aiProviderService = {
  async generate(prompt: string, audioSourceUrl?: string): Promise<{ requestId: string }> {
    const apiKey  = process.env.AI_PROVIDER_API_KEY
    const baseUrl = process.env.AI_PROVIDER_BASE_URL

    if (!apiKey || !baseUrl) {
      console.warn('[ai] No AI provider configured — using mock generation')
      return { requestId: `mock-${Date.now()}` }
    }

    // Example: Replicate-style API call
    const response = await axios.post(
      `${baseUrl}/v1/predictions`,
      {
        version: 'your-model-version-id',
        input: {
          prompt,
          audio_input: audioSourceUrl,
          duration: 180,
          output_format: 'mp3',
        },
      },
      {
        headers: {
          Authorization: `Token ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    )

    return { requestId: response.data.id }
  },

  async getStatus(requestId: string): Promise<{
    status: 'starting' | 'processing' | 'succeeded' | 'failed'
    outputUrl?: string
    progress?: number
  }> {
    const apiKey  = process.env.AI_PROVIDER_API_KEY
    const baseUrl = process.env.AI_PROVIDER_BASE_URL

    if (!apiKey || !baseUrl || requestId.startsWith('mock-')) {
      // Mock: always return succeeded after a delay
      return { status: 'succeeded', outputUrl: 'https://example.com/sample.mp3', progress: 100 }
    }

    const response = await axios.get(`${baseUrl}/v1/predictions/${requestId}`, {
      headers: { Authorization: `Token ${apiKey}` },
    })

    const { status, output, logs } = response.data
    return {
      status,
      outputUrl: output?.[0],
      progress: status === 'succeeded' ? 100 : status === 'processing' ? 50 : 0,
    }
  },
}
