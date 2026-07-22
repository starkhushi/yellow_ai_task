export class ConversationService {
  constructor(conversationModel) {
    this.conversationModel = conversationModel
  }

  listByProject(userId, projectId) {
    return this.conversationModel
      .find({ userId, projectId })
      .select('title updatedAt')
      .sort({ updatedAt: -1 })
  }

  getOwned(userId, conversationId) {
    return this.conversationModel.findOne({ _id: conversationId, userId })
  }

  create(data) {
    return this.conversationModel.create(data)
  }

  remove(userId, conversationId) {
    return this.conversationModel.findOneAndDelete({ _id: conversationId, userId })
  }
}
