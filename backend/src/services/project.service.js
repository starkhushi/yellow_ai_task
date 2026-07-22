export class ProjectService {
  constructor(projectModel) {
    this.projectModel = projectModel
  }

  list(userId) {
    return this.projectModel.find({ userId }).sort({ updatedAt: -1 })
  }

  getOwned(userId, projectId) {
    return this.projectModel.findOne({ _id: projectId, userId })
  }

  create(data) {
    return this.projectModel.create(data)
  }

  update(userId, projectId, data) {
    return this.projectModel.findOneAndUpdate({ _id: projectId, userId }, data, {
      new: true,
    })
  }

  remove(userId, projectId) {
    return this.projectModel.findOneAndDelete({ _id: projectId, userId })
  }

  addFile(userId, projectId, file) {
    return this.projectModel.findOneAndUpdate(
      { _id: projectId, userId },
      { $push: { files: file } },
      { new: true }
    )
  }
}
