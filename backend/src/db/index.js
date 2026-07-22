import mongoose from 'mongoose'

import { ENV } from '../config/index.js'

export const connectDB = async () => {
  if (!ENV.MONGODB_URL) throw new Error('MONGODB_URL is not set')
  await mongoose.connect(ENV.MONGODB_URL, { dbName: ENV.DB_NAME })
}
