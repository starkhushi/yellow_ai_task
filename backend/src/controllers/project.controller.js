import { ApiError, ApiResponse } from '../utils/index.js'

export class ProjectController {
  constructor(projectService, mlService) {
    this.projectService = projectService
    this.mlService = mlService
  }

  list = async (req, res) => {
    const projects = await this.projectService.list(req.user._id)
    res.status(200).json(new ApiResponse(200, projects))
  }

  get = async (req, res) => {
    const project = await this.projectService.getOwned(req.user._id, req.params.id)
    if (!project) throw new ApiError(404, 'Project not found')
    res.status(200).json(new ApiResponse(200, project))
  }

  create = async (req, res) => {
    const project = await this.projectService.create({
      userId: req.user._id,
      ...req.body,
    })
    res.status(201).json(new ApiResponse(201, project, 'Project created'))
  }

  update = async (req, res) => {
    const { name, description, systemPrompt, model } = req.body
    const project = await this.projectService.update(req.user._id, req.params.id, {
      name,
      description,
      systemPrompt,
      model,
    })
    if (!project) throw new ApiError(404, 'Project not found')
    res.status(200).json(new ApiResponse(200, project, 'Project updated'))
  }

  remove = async (req, res) => {
    const project = await this.projectService.remove(req.user._id, req.params.id)
    if (!project) throw new ApiError(404, 'Project not found')
    res.status(200).json(new ApiResponse(200, {}, 'Project deleted'))
  }

  uploadFile = async (req, res) => {
    if (!req.file) throw new ApiError(400, 'No file provided')

    const project = await this.projectService.getOwned(req.user._id, req.params.id)
    if (!project) throw new ApiError(404, 'Project not found')

    const meta = await this.mlService.uploadFile(req.file)
    const updated = await this.projectService.addFile(req.user._id, req.params.id, meta)
    res.status(201).json(new ApiResponse(201, updated, 'File uploaded'))
  }
}
