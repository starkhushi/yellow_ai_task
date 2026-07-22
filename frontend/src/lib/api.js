import axios from 'axios'

import store from '@/store'
import { logout } from '@/store/slices/auth-slice'
import { API_URL } from '@/constants'

const client = axios.create({ baseURL: API_URL })

// Attach the JWT from the persisted store to every request.
client.interceptors.request.use((config) => {
  const { token } = store.getState().auth
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Bounce the user on an expired/invalid session.
client.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(logout())
      if (!location.pathname.startsWith('/auth')) location.href = '/auth'
    }
    return Promise.reject(error)
  }
)

export const api = {
  register: (data) => client.post('/auth/register', data),
  login: (data) => client.post('/auth/login', data),

  listProjects: () => client.get('/projects'),
  getProject: (id) => client.get(`/projects/${id}`),
  createProject: (data) => client.post('/projects', data),
  updateProject: (id, data) => client.put(`/projects/${id}`, data),
  deleteProject: (id) => client.delete(`/projects/${id}`),
  uploadFile: (id, file) => {
    const form = new FormData()
    form.append('file', file)
    return client.post(`/projects/${id}/files`, form)
  },

  listConversations: (projectId) => client.get(`/projects/${projectId}/conversations`),
  createConversation: (projectId, title) =>
    client.post(`/projects/${projectId}/conversations`, { title }),
  getConversation: (id) => client.get(`/conversations/${id}`),
  deleteConversation: (id) => client.delete(`/conversations/${id}`),
}

// Streaming chat — reads the text/plain stream and calls onChunk for each delta.
export const streamChat = async (conversationId, message, onChunk, signal) => {
  const { token } = store.getState().auth
  const res = await fetch(`${API_URL}/conversations/${conversationId}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message }),
    signal,
  })
  if (!res.ok || !res.body) throw new Error('Chat request failed')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    onChunk(decoder.decode(value))
  }
}
