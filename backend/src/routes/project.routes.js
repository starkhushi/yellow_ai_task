import { Router } from 'express'

import { projectController, conversationController } from '../container.js'
import { verifyJWT, validate, upload } from '../middlewares/index.js'
import { asyncHandler } from '../utils/index.js'
import { projectValidator } from '../validators/index.js'

const router = Router()

router.use(verifyJWT)

router.get('/', asyncHandler(projectController.list))
router.post('/', projectValidator, validate, asyncHandler(projectController.create))
router.get('/:id', asyncHandler(projectController.get))
router.put('/:id', asyncHandler(projectController.update))
router.delete('/:id', asyncHandler(projectController.remove))
router.post('/:id/files', upload.single('file'), asyncHandler(projectController.uploadFile))

// Conversations live under a project.
router.get('/:projectId/conversations', asyncHandler(conversationController.list))
router.post('/:projectId/conversations', asyncHandler(conversationController.create))

export default router
