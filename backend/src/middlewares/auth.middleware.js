import jwt from 'jsonwebtoken'

import { ENV } from '../config/index.js'
import { UserModel } from '../models/index.js'
import { ApiError, asyncHandler } from '../utils/index.js'

export const verifyJWT = asyncHandler(async (req, _res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '')
  if (!token) throw new ApiError(401, 'Unauthorized request')

  let decoded
  try {
    decoded = jwt.verify(token, ENV.ACCESS_TOKEN_SECRET)
  } catch {
    throw new ApiError(401, 'Invalid or expired token')
  }

  const user = await UserModel.findById(decoded._id).select('-password')
  if (!user) throw new ApiError(401, 'User no longer exists')

  req.user = user
  next()
})
