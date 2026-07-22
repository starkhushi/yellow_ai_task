import jwt from 'jsonwebtoken'

import { ENV } from '../config/index.js'

export class TokenService {
  sign(payload) {
    return jwt.sign(payload, ENV.ACCESS_TOKEN_SECRET, {
      expiresIn: ENV.ACCESS_TOKEN_EXPIRY,
    })
  }

  verify(token) {
    return jwt.verify(token, ENV.ACCESS_TOKEN_SECRET)
  }
}
