import { model, Schema } from 'mongoose'

// A "project" is an agent: a named bot with its own system prompt, model and files.
const projectSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    systemPrompt: { type: String, default: 'You are a helpful assistant.' },
    model: { type: String, default: 'gpt-4o-mini' },
    files: [
      {
        fileId: String,
        filename: String,
        bytes: Number,
      },
    ],
  },
  { timestamps: true }
)

export const ProjectModel = model('Project', projectSchema)
