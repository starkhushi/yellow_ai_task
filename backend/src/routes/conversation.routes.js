import { Router } from 'express'

import { conversationController } from '../container.js'
import { verifyJWT } from '../middlewares/index.js'
import { asyncHandler } from '../utils/index.js'

const router = Router()

router.use(verifyJWT)

router.get('/:id', asyncHandler(conversationController.get))
router.delete('/:id', asyncHandler(conversationController.remove))
router.post('/:id/chat', asyncHandler(conversationController.chat))

export default router
