// Wire models -> services -> controllers once, then share across routes.
import { UserModel, ProjectModel, ConversationModel } from './models/index.js'
import {
  TokenService,
  HashService,
  UserService,
  ProjectService,
  ConversationService,
  MLService,
} from './services/index.js'
import {
  AuthController,
  ProjectController,
  ConversationController,
} from './controllers/index.js'

const tokenService = new TokenService()
const hashService = new HashService()
const mlService = new MLService()

const userService = new UserService(UserModel)
const projectService = new ProjectService(ProjectModel)
const conversationService = new ConversationService(ConversationModel)

export const authController = new AuthController(userService, hashService, tokenService)
export const projectController = new ProjectController(projectService, mlService)
export const conversationController = new ConversationController(
  conversationService,
  projectService,
  mlService
)
