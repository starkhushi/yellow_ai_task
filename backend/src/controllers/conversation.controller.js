import { ApiError, ApiResponse } from '../utils/index.js'
import { logger } from '../logger/index.js'

export class ConversationController {
  constructor(conversationService, projectService, mlService) {
    this.conversationService = conversationService
    this.projectService = projectService
    this.mlService = mlService
  }

  list = async (req, res) => {
    const items = await this.conversationService.listByProject(
      req.user._id,
      req.params.projectId
    )
    res.status(200).json(new ApiResponse(200, items))
  }

  create = async (req, res) => {
    const project = await this.projectService.getOwned(req.user._id, req.params.projectId)
    if (!project) throw new ApiError(404, 'Project not found')

    const conversation = await this.conversationService.create({
      userId: req.user._id,
      projectId: project._id,
      title: req.body.title || 'New chat',
    })
    res.status(201).json(new ApiResponse(201, conversation, 'Conversation created'))
  }

  get = async (req, res) => {
    const conversation = await this.conversationService.getOwned(req.user._id, req.params.id)
    if (!conversation) throw new ApiError(404, 'Conversation not found')
    res.status(200).json(new ApiResponse(200, conversation))
  }

  remove = async (req, res) => {
    const deleted = await this.conversationService.remove(req.user._id, req.params.id)
    if (!deleted) throw new ApiError(404, 'Conversation not found')
    res.status(200).json(new ApiResponse(200, {}, 'Conversation deleted'))
  }

  // Streaming chat: persist the user turn, proxy the ML stream to the client,
  // then persist the assembled assistant reply.
  chat = async (req, res) => {
    const { message } = req.body
    if (!message?.trim()) throw new ApiError(400, 'Message is required')

    const conversation = await this.conversationService.getOwned(req.user._id, req.params.id)
    if (!conversation) throw new ApiError(404, 'Conversation not found')

    const project = await this.projectService.getOwned(req.user._id, conversation.projectId)
    if (!project) throw new ApiError(404, 'Project not found')

    conversation.messages.push({ role: 'user', content: message })
    if (conversation.messages.length === 1) conversation.title = message.slice(0, 60)
    await conversation.save()

    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.setHeader('Cache-Control', 'no-cache')

    const controller = new AbortController()
    req.on('close', () => controller.abort())

    let assistant = ''
    try {
      const mlRes = await this.mlService.chatStream(
        {
          messages: conversation.messages.map((m) => ({ role: m.role, content: m.content })),
          system_prompt: project.systemPrompt,
          model: project.model,
          file_ids: project.files.map((f) => f.fileId).filter(Boolean),
        },
        controller.signal
      )

      if (!mlRes.ok || !mlRes.body) throw new Error('ML service request failed')

      const reader = mlRes.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        assistant += chunk
        res.write(chunk)
      }
    } catch (error) {
      if (error.name !== 'AbortError') logger.error({ msg: 'chat stream failed', error: error.message })
      if (!assistant) res.write('\n[error] Failed to generate a response.')
    } finally {
      if (assistant.trim()) {
        conversation.messages.push({ role: 'assistant', content: assistant })
        await conversation.save()
      }
      res.end()
    }
  }
}
