import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

let mongod: MongoMemoryServer

export async function connectTestDB() {
  if (mongoose.connection.readyState !== 0) return
  mongod = await MongoMemoryServer.create()
  await mongoose.connect(mongod.getUri())
}

export async function disconnectTestDB() {
  await mongoose.disconnect()
  if (mongod) await mongod.stop()
}

export async function clearTestDB() {
  const collections = mongoose.connection.collections
  for (const key in collections) {
    await collections[key].deleteMany({})
  }
}
