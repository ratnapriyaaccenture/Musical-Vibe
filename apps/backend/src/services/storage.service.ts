import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export class StorageService {
  private client: S3Client | null = null
  private bucket: string
  private region: string
  private readonly configured: boolean

  constructor() {
    this.bucket = process.env.S3_BUCKET_NAME ?? ''
    this.region = process.env.AWS_REGION ?? 'us-east-1'

    this.configured = !!(
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      this.bucket
    )

    if (this.configured) {
      this.client = new S3Client({
        region: this.region,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
        },
      })
      console.log(`[s3] Storage service initialized — bucket: ${this.bucket} region: ${this.region}`)
    } else {
      console.log('[s3] AWS credentials not configured — file uploads will be skipped (set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, S3_BUCKET_NAME)')
    }
  }

  isConfigured(): boolean {
    return this.configured
  }

  /**
   * Upload a file buffer to S3.
   * Returns the S3 key on success.
   */
  async upload(key: string, body: Buffer, contentType: string): Promise<string> {
    if (!this.client) throw new Error('S3 not configured')

    await this.client.send(new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      ServerSideEncryption: 'AES256',
    }))

    console.log(`[s3] Uploaded: ${key} (${(body.length / 1024).toFixed(1)} KB)`)
    return key
  }

  /**
   * Generate a pre-signed URL for temporary read access.
   * Falls back to returning the key as-is if it's already a full URL (dev mode).
   * @param key     S3 object key or a full https:// URL (dev fallback)
   * @param expiresIn  Expiry in seconds (default: 3600 = 1 hour)
   */
  async getSignedUrl(key: string, expiresIn = 3600): Promise<string> {
    // Dev fallback: if key is already a full URL, return it directly
    if (key.startsWith('http://') || key.startsWith('https://')) return key

    if (!this.client) throw new Error('S3 not configured')

    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key })
    return getSignedUrl(this.client, command, { expiresIn })
  }

  /**
   * Delete an object from S3.
   * Silently succeeds if S3 is not configured.
   */
  async delete(key: string): Promise<void> {
    if (!this.client || key.startsWith('http')) return

    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }))
    console.log(`[s3] Deleted: ${key}`)
  }

  /**
   * Check whether an object exists in S3.
   */
  async exists(key: string): Promise<boolean> {
    if (!this.client || key.startsWith('http')) return false

    try {
      await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }))
      return true
    } catch {
      return false
    }
  }

  /**
   * Build the S3 key for a user's source audio upload.
   */
  static sourceKey(userId: string, filename: string): string {
    return `users/${userId}/source/${filename}`
  }

  /**
   * Build the S3 key for a generated track.
   */
  static trackKey(trackId: string): string {
    return `tracks/${trackId}/generated.mp3`
  }

  /**
   * Build the S3 key for cover art.
   */
  static coverArtKey(trackId: string): string {
    return `tracks/${trackId}/cover.jpg`
  }
}

export const storageService = new StorageService()
