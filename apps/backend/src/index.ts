import { createApp } from './app'

const PORT = parseInt(process.env.PORT ?? '4000', 10)

async function bootstrap() {
  const app = await createApp()
  app.listen(PORT, () => {
    console.log(`[server] Musical Vibe API running on http://localhost:${PORT}`)
    console.log(`[server] Environment: ${process.env.NODE_ENV ?? 'development'}`)
  })
}

bootstrap().catch((err) => {
  console.error('[server] Fatal startup error:', err)
  process.exit(1)
})
