export class UserService {
  constructor(userModel) {
    this.userModel = userModel
  }

  getByEmail(email) {
    return this.userModel.findOne({ email })
  }

  getById(id) {
    return this.userModel.findById(id)
  }

  create(user) {
    return this.userModel.create(user)
  }
}
