import { config } from 'dotenv'

config()

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 5000,

  MONGODB_URL: process.env.MONGODB_URL,
  DB_NAME: process.env.DB_NAME || 'agenthub',

  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
  ACCESS_TOKEN_EXPIRY: process.env.ACCESS_TOKEN_EXPIRY || '7d',

  ML_BASE_URL: process.env.ML_BASE_URL || 'http://localhost:8000',
  FRONTEND_URL: process.env.FRONTEND_URL || '*',
}
