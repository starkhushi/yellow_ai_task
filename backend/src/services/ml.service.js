import { ENV } from '../config/index.js'

// Talks to the Python ML service (OpenAI streaming + file uploads).
export class MLService {
  constructor(baseUrl = ENV.ML_BASE_URL) {
    this.baseUrl = baseUrl
  }

  // Returns the raw fetch Response so the caller can pipe the stream through.
  chatStream(body, signal) {
    return fetch(`${this.baseUrl}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  }

  async uploadFile({ buffer, originalname, mimetype }) {
    const form = new FormData()
    form.append('file', new Blob([buffer], { type: mimetype }), originalname)

    const res = await fetch(`${this.baseUrl}/files`, { method: 'POST', body: form })
    if (!res.ok) throw new Error('File upload to ML service failed')
    // Map the ML service's snake_case response to our schema's camelCase field.
    const data = await res.json()
    return { fileId: data.file_id, filename: data.filename, bytes: data.bytes }
  }
}
