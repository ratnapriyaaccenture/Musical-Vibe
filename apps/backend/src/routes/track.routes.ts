import { Router } from 'express'
import { authMiddleware, type AuthRequest } from '../middleware/auth.middleware'
import { asyncHandler, AppError } from '../middleware/error.middleware'
import { Track } from '../models/track.model'
import { storageService } from '../services/storage.service'

const router = Router()
router.use(authMiddleware)

// GET /api/v1/tracks
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const page  = parseInt(req.query.page as string ?? '1', 10)
  const limit = parseInt(req.query.limit as string ?? '20', 10)
  const skip  = (page - 1) * limit

  const [tracks, total] = await Promise.all([
    Track.find({ userId: req.userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Track.countDocuments({ userId: req.userId }),
  ])

  // Generate signed URLs for all tracks in parallel (15-minute expiry for list view)
  const formatted = await Promise.all(tracks.map(t => formatTrack(t, 900)))

  res.json({ tracks: formatted, total, page, pages: Math.ceil(total / limit) })
}))

// GET /api/v1/tracks/:id
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const track = await Track.findOne({ _id: req.params.id, userId: req.userId })
  if (!track) throw new AppError('Track not found', 404)
  res.json({ track: await formatTrack(track, 3600) })
}))

// PATCH /api/v1/tracks/:id
router.patch('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const { title, metadata } = req.body
  const track = await Track.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { $set: { title, metadata } },
    { new: true }
  )
  if (!track) throw new AppError('Track not found', 404)
  res.json({ track: await formatTrack(track) })
}))

// DELETE /api/v1/tracks/:id
router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const track = await Track.findOneAndDelete({ _id: req.params.id, userId: req.userId })
  if (!track) throw new AppError('Track not found', 404)

  // Clean up S3 objects when a track is deleted
  if (track.sourceAudio?.storageKey) {
    await storageService.delete(track.sourceAudio.storageKey)
  }
  if (track.generatedAudio?.mp3Key) {
    await storageService.delete(track.generatedAudio.mp3Key)
  }
  if (track.coverArtKey) {
    await storageService.delete(track.coverArtKey)
  }

  res.json({ message: 'Track deleted' })
}))

// GET /api/v1/tracks/:id/download
router.get('/:id/download', asyncHandler(async (req: AuthRequest, res) => {
  const track = await Track.findOne({ _id: req.params.id, userId: req.userId })
  if (!track) throw new AppError('Track not found', 404)
  if (track.status !== 'ready') throw new AppError('Track not ready', 400)

  const key = track.generatedAudio?.mp3Key ?? ''
  if (!key) throw new AppError('Audio not available', 404)

  // Generate a 1-hour signed URL for download
  const url = await storageService.getSignedUrl(key, 3600)

  res.json({ url })
}))

/**
 * Format a track document for API responses.
 * Generates a pre-signed S3 URL for the audio (or returns the key as-is for dev mode).
 * @param t          Mongoose track document
 * @param expiresIn  Signed URL expiry in seconds (default 3600 = 1 hour)
 */
async function formatTrack(t: any, expiresIn = 3600) {
  let mp3Url: string | undefined

  if (t.generatedAudio?.mp3Key) {
    mp3Url = await storageService.getSignedUrl(t.generatedAudio.mp3Key, expiresIn)
  }

  let coverArtUrl: string | undefined
  if (t.coverArtKey) {
    coverArtUrl = await storageService.getSignedUrl(t.coverArtKey, expiresIn)
  }

  return {
    id: t._id.toString(),
    userId: t.userId.toString(),
    title: t.title,
    artistName: t.artistName,
    status: t.status,
    sourceAudio: t.sourceAudio,
    generatedAudio: t.generatedAudio
      ? {
          ...t.generatedAudio.toObject?.() ?? t.generatedAudio,
          mp3Url,
        }
      : undefined,
    metadata: t.metadata,
    coverArtUrl,
    waveformData: t.waveformData,
    downloadCount: t.downloadCount,
    streamCount: t.streamCount,
    isPublic: t.isPublic,
    isDistributed: t.isDistributed,
    createdAt: t.createdAt?.toISOString(),
    updatedAt: t.updatedAt?.toISOString(),
  }
}

export default router
