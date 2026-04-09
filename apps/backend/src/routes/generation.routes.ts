import { Router } from 'express'
import multer from 'multer'
import { authMiddleware, type AuthRequest } from '../middleware/auth.middleware'
import { asyncHandler, AppError } from '../middleware/error.middleware'
import { Track } from '../models/track.model'
import { GenerationJob } from '../models/generation-job.model'
import { User } from '../models/user.model'
import { aiProviderService } from '../services/ai-provider.service'
import { storageService, StorageService } from '../services/storage.service'

const router = Router()
router.use(authMiddleware)

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/ogg']
    cb(null, allowed.includes(file.mimetype))
  },
})

// POST /api/v1/generation/upload
router.post('/upload', upload.single('audio'), asyncHandler(async (req: AuthRequest, res) => {
  if (!req.file) throw new AppError('Audio file required', 400)

  const user = await User.findById(req.userId)
  if (!user) throw new AppError('User not found', 404)

  const ext = req.file.mimetype.split('/')[1] ?? 'webm'
  const storageKey = StorageService.sourceKey(req.userId!, `${Date.now()}.${ext}`)

  // Upload source audio to S3 (skipped when S3 is not configured)
  if (storageService.isConfigured()) {
    await storageService.upload(storageKey, req.file.buffer, req.file.mimetype)
  }

  const track = await Track.create({
    userId: req.userId,
    artistName: user.displayName,
    status: 'queued',
    sourceAudio: {
      storageKey,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      durationSeconds: 0,
    },
  })

  res.json({ trackId: track._id.toString() })
}))

// POST /api/v1/generation/generate
router.post('/generate', asyncHandler(async (req: AuthRequest, res) => {
  const { trackId, params } = req.body
  if (!trackId || !params) throw new AppError('trackId and params required', 400)

  const track = await Track.findOne({ _id: trackId, userId: req.userId })
  if (!track) throw new AppError('Track not found', 404)

  const prompt = buildPrompt(params)

  const job = await GenerationJob.create({
    userId: req.userId,
    trackId,
    status: 'queued',
    progress: 0,
    params,
    prompt,
  })

  await Track.findByIdAndUpdate(trackId, { status: 'generating' })

  // Start async generation (replace with BullMQ worker in production)
  simulateGeneration(job._id.toString(), track._id.toString())

  res.json({ jobId: job._id.toString() })
}))

// GET /api/v1/generation/jobs/:jobId
router.get('/jobs/:jobId', asyncHandler(async (req: AuthRequest, res) => {
  const job = await GenerationJob.findOne({ _id: req.params.jobId, userId: req.userId })
  if (!job) throw new AppError('Job not found', 404)

  res.json({
    job: {
      id: job._id.toString(),
      trackId: job.trackId.toString(),
      userId: job.userId.toString(),
      status: job.status,
      progress: job.progress,
      params: job.params,
      errorMessage: job.errorMessage,
      startedAt: job.startedAt?.toISOString(),
      completedAt: job.completedAt?.toISOString(),
      createdAt: job.createdAt?.toISOString(),
    },
  })
}))

// POST /api/v1/generation/jobs/:jobId/cancel
router.post('/jobs/:jobId/cancel', asyncHandler(async (req: AuthRequest, res) => {
  await GenerationJob.findOneAndUpdate(
    { _id: req.params.jobId, userId: req.userId },
    { status: 'failed', errorMessage: 'Cancelled by user' }
  )
  res.json({ message: 'Job cancelled' })
}))

function buildPrompt(params: any): string {
  return [
    `Genre: ${params.genre}`,
    `Mood: ${params.mood?.join(', ')}`,
    `Tempo: ${params.tempo}`,
    `Style: ${params.style}`,
    `Energy: ${params.energy}%`,
    params.customPrompt ? `Additional: ${params.customPrompt}` : '',
  ].filter(Boolean).join('. ')
}

// Simulate AI generation progress
// In production: replace with a BullMQ worker that calls the real AI provider
async function simulateGeneration(jobId: string, trackId: string) {
  const stages = [
    { progress: 15, delay: 1500, status: 'processing' as const },
    { progress: 35, delay: 3000 },
    { progress: 55, delay: 3000 },
    { progress: 75, delay: 2500 },
    { progress: 90, delay: 2000 },
    { progress: 100, delay: 1000 },
  ]

  for (const stage of stages) {
    await new Promise(r => setTimeout(r, stage.delay))
    await GenerationJob.findByIdAndUpdate(jobId, {
      progress: stage.progress,
      ...(stage.status ? { status: stage.status, startedAt: new Date() } : {}),
    })
  }

  await GenerationJob.findByIdAndUpdate(jobId, {
    status: 'completed',
    progress: 100,
    completedAt: new Date(),
  })

  const waveformData = Array.from({ length: 100 }, () => 0.1 + Math.random() * 0.9)

  // Determine the mp3Key:
  //   - When S3 is configured: store the S3 object key (signed URL generated on-demand)
  //   - Otherwise: use a public royalty-free sample for local development
  let mp3Key: string
  if (storageService.isConfigured()) {
    // In production this key would be written by the real AI worker after uploading to S3.
    // For the simulation we record the key path; swap this with the actual AI output upload.
    mp3Key = StorageService.trackKey(trackId)
    console.log(`[generation] S3 configured — mp3Key set to ${mp3Key} (upload the real AI audio here)`)
  } else {
    const samples = [
      'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
      'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
      'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
      'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    ]
    mp3Key = samples[Math.floor(Math.random() * samples.length)]
  }

  await Track.findByIdAndUpdate(trackId, {
    status: 'ready',
    'generatedAudio.mp3Key': mp3Key,
    'generatedAudio.durationSeconds': 180 + Math.floor(Math.random() * 120),
    'generatedAudio.bpm': 90 + Math.floor(Math.random() * 60),
    'generatedAudio.key': ['C Major', 'G Major', 'A Minor', 'D Major', 'E Minor'][Math.floor(Math.random() * 5)],
    waveformData,
  })

  const job = await GenerationJob.findById(jobId)
  if (job) await User.findByIdAndUpdate(job.userId, { $inc: { 'stats.tracksGenerated': 1 } })
}

export default router
