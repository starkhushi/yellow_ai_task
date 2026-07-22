import { ApiError } from '../utils/index.js'
import { logger } from '../logger/index.js'

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  const statusCode = err instanceof ApiError ? err.statusCode : 500
  const message = err.message || 'Internal server error'

  if (statusCode >= 500) logger.error({ msg: message, stack: err.stack })

  res.status(statusCode).json({
    statusCode,
    success: false,
    message,
    errors: err.errors || [],
  })
}
