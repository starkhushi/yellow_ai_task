import cors from 'cors'
import express from 'express'

import { ENV } from './config/index.js'
import { connectDB } from './db/index.js'
import { logger } from './logger/index.js'
import { errorHandler } from './middlewares/index.js'
import { authRoutes, projectRoutes, conversationRoutes } from './routes/index.js'
import { ApiResponse } from './utils/index.js'

const app = express()

app.use(cors({ origin: ENV.FRONTEND_URL, credentials: true }))
app.use(express.json())

app.get('/', (_req, res) => res.json(new ApiResponse(200, { msg: 'AgentHub API' })))
app.get('/health', (_req, res) => res.json({ status: 'OK' }))

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/projects', projectRoutes)
app.use('/api/v1/conversations', conversationRoutes)

app.use(errorHandler)

const start = async () => {
  try {
    await connectDB()
    logger.info({ msg: 'DB connected' })
    app.listen(ENV.PORT, () => logger.info({ msg: `Server on port ${ENV.PORT}` }))
  } catch (error) {
    logger.error({ msg: 'Startup failed', error: error.message })
    process.exit(1)
  }
}

start()

export default app
