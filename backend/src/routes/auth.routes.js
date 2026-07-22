import { Router } from 'express'

import { authController } from '../container.js'
import { verifyJWT, validate } from '../middlewares/index.js'
import { asyncHandler } from '../utils/index.js'
import { registerValidator, loginValidator } from '../validators/index.js'

const router = Router()

router.post('/register', registerValidator, validate, asyncHandler(authController.register))
router.post('/login', loginValidator, validate, asyncHandler(authController.login))
router.get('/me', verifyJWT, asyncHandler(authController.me))

export default router
