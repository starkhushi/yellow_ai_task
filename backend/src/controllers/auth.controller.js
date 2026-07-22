import { ApiError, ApiResponse } from '../utils/index.js'

export class AuthController {
  constructor(userService, hashService, tokenService) {
    this.userService = userService
    this.hashService = hashService
    this.tokenService = tokenService
  }

  _shape(user, token) {
    return {
      user: { _id: user._id, fullName: user.fullName, email: user.email },
      token,
    }
  }

  register = async (req, res) => {
    const { fullName, email, password } = req.body

    const existing = await this.userService.getByEmail(email)
    if (existing) throw new ApiError(409, 'An account with this email already exists')

    const hashed = await this.hashService.hash(password)
    const user = await this.userService.create({ fullName, email, password: hashed })

    const token = this.tokenService.sign({ _id: user._id })
    res
      .status(201)
      .json(new ApiResponse(201, this._shape(user, token), 'Account created'))
  }

  login = async (req, res) => {
    const { email, password } = req.body

    const user = await this.userService.getByEmail(email)
    if (!user) throw new ApiError(401, 'Invalid credentials')

    const match = await this.hashService.compare(password, user.password)
    if (!match) throw new ApiError(401, 'Invalid credentials')

    const token = this.tokenService.sign({ _id: user._id })
    res.status(200).json(new ApiResponse(200, this._shape(user, token), 'Logged in'))
  }

  me = async (req, res) => {
    res.status(200).json(new ApiResponse(200, { user: req.user }, 'Current user'))
  }
}
