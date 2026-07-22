import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ArrowLeft, Upload, FileText, Trash2 } from 'lucide-react'

import { api } from '@/lib/api'
import { MODELS } from '@/constants'
import Header from '@/components/header'
import { Button, Input, Textarea, Field, Spinner } from '@/components/ui'

export default function ProjectSettings() {
  const { id } = useParams()
  const navigate = useNavigate()
  const fileInput = useRef(null)
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const { data: project, refetch } = useQuery({
    queryKey: ['project', id],
    queryFn: () => api.getProject(id).then((r) => r.data.data),
  })

  useEffect(() => {
    if (project) setForm(project)
  }, [project])

  if (!form) return <div className="grid min-h-full place-items-center"><Spinner /></div>

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const save = async () => {
    setSaving(true)
    try {
      await api.updateProject(id, form)
      toast.success('Saved')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      await api.uploadFile(id, file)
      await refetch()
      toast.success('File uploaded')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed')
    } finally {
      setUploading(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const remove = async () => {
    if (!confirm('Delete this agent and all its chats?')) return
    await api.deleteProject(id)
    toast.success('Agent deleted')
    navigate('/')
  }

  return (
    <div className="min-h-full">
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200">
            <ArrowLeft size={16} /> Back
          </Link>
          <Link to={`/projects/${id}/chat`}>
            <Button variant="outline">Open chat</Button>
          </Link>
        </div>

        <h1 className="text-xl font-semibold">Agent settings</h1>

        <div className="mt-5 space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <Field label="Name">
            <Input value={form.name} onChange={update('name')} />
          </Field>
          <Field label="Description">
            <Textarea rows={2} value={form.description} onChange={update('description')} />
          </Field>
          <Field label="System prompt">
            <Textarea rows={5} value={form.systemPrompt} onChange={update('systemPrompt')} placeholder="You are a helpful assistant..." />
          </Field>
          <Field label="Model">
            <select
              value={form.model}
              onChange={update('model')}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-400"
            >
              {MODELS.map((m) => <option key={m} value={m} className="bg-[#0f1420]">{m}</option>)}
            </select>
          </Field>
          <Button onClick={save} disabled={saving}>
            {saving ? <Spinner /> : 'Save changes'}
          </Button>
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-medium">Knowledge files</h2>
              <p className="text-sm text-slate-400">Upload PDFs for the agent to reference (OpenAI Files API).</p>
            </div>
            <input ref={fileInput} type="file" accept=".pdf,.txt,.md" hidden onChange={onFile} />
            <Button variant="outline" disabled={uploading} onClick={() => fileInput.current?.click()}>
              {uploading ? <Spinner /> : <><Upload size={15} /> Upload</>}
            </Button>
          </div>
          <div className="mt-4 space-y-2">
            {form.files?.length ? (
              form.files.map((f) => (
                <div key={f.fileId} className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-sm">
                  <FileText size={15} className="text-indigo-400" />
                  <span className="flex-1 truncate">{f.filename}</span>
                  <span className="text-xs text-slate-500">{(f.bytes / 1024).toFixed(0)} KB</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No files uploaded.</p>
            )}
          </div>
        </div>

        <button onClick={remove} className="mt-6 flex items-center gap-2 text-sm text-red-400 hover:underline">
          <Trash2 size={15} /> Delete agent
        </button>
      </main>
    </div>
  )
}
