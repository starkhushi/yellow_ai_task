import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Plus, Send, Settings, Bot, User, MessageSquare, ArrowLeft } from 'lucide-react'

import { api, streamChat } from '@/lib/api'
import { Button, Textarea, Spinner } from '@/components/ui'

export default function Chat() {
  const { id, conversationId } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const loadedRef = useRef(null)
  const bottomRef = useRef(null)

  const { data: project } = useQuery({
    queryKey: ['project', id],
    queryFn: () => api.getProject(id).then((r) => r.data.data),
  })

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations', id],
    queryFn: () => api.listConversations(id).then((r) => r.data.data),
  })

  // Load an existing conversation's history (once per id).
  useEffect(() => {
    if (!conversationId) {
      setMessages([])
      loadedRef.current = null
      return
    }
    if (loadedRef.current === conversationId) return
    loadedRef.current = conversationId
    api.getConversation(conversationId).then((r) => setMessages(r.data.data.messages))
  }, [conversationId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    const text = input.trim()
    if (!text || streaming) return
    setInput('')
    setStreaming(true)

    // Ensure a conversation exists before streaming into it.
    let convId = conversationId
    try {
      if (!convId) {
        const res = await api.createConversation(id, text.slice(0, 60))
        convId = res.data.data._id
        loadedRef.current = convId
        navigate(`/projects/${id}/chat/${convId}`, { replace: true })
      }
    } catch {
      toast.error('Could not start conversation')
      setStreaming(false)
      return
    }

    setMessages((prev) => [...prev, { role: 'user', content: text }, { role: 'assistant', content: '' }])

    try {
      await streamChat(convId, text, (chunk) => {
        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = {
            role: 'assistant',
            content: next[next.length - 1].content + chunk,
          }
          return next
        })
      })
      qc.invalidateQueries({ queryKey: ['conversations', id] })
    } catch {
      toast.error('Failed to get a response')
    } finally {
      setStreaming(false)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-white/[0.02] sm:flex">
        <div className="flex items-center justify-between border-b border-white/10 p-3">
          <Link to="/" className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200">
            <ArrowLeft size={15} /> Agents
          </Link>
          <Link to={`/projects/${id}/settings`} className="text-slate-400 hover:text-slate-200">
            <Settings size={16} />
          </Link>
        </div>
        <div className="p-3">
          <Button className="w-full" onClick={() => navigate(`/projects/${id}/chat`)}>
            <Plus size={15} /> New chat
          </Button>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto px-2 pb-3">
          {conversations.map((c) => (
            <Link
              key={c._id}
              to={`/projects/${id}/chat/${c._id}`}
              className={`flex items-center gap-2 truncate rounded-lg px-3 py-2 text-sm ${
                c._id === conversationId ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5'
              }`}
            >
              <MessageSquare size={14} className="shrink-0" />
              <span className="truncate">{c.title}</span>
            </Link>
          ))}
        </div>
      </aside>

      {/* Chat area */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-500/20 text-indigo-400">
            <Bot size={17} />
          </span>
          <div>
            <p className="text-sm font-medium">{project?.name || 'Agent'}</p>
            <p className="text-xs text-slate-500">{project?.model}</p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-4 py-6">
            {messages.length === 0 ? (
              <div className="grid place-items-center py-24 text-center text-slate-500">
                <Bot size={32} />
                <p className="mt-3">Ask {project?.name || 'your agent'} anything.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((m, i) => (
                  <div key={i} className="flex gap-3">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                      m.role === 'user' ? 'bg-white/10 text-slate-300' : 'bg-indigo-500/20 text-indigo-400'
                    }`}>
                      {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </span>
                    <div className="prose-chat min-w-0 flex-1 pt-1 text-sm leading-relaxed text-slate-200">
                      {m.content ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                      ) : (
                        <Spinner className="text-slate-500" />
                      )}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="mx-auto flex max-w-3xl items-end gap-2">
            <Textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Type a message..."
              className="max-h-40"
            />
            <Button onClick={send} disabled={streaming || !input.trim()} className="h-[38px]">
              {streaming ? <Spinner /> : <Send size={16} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
