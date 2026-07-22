import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus, MessageSquare, Settings, Bot } from 'lucide-react'

import { api } from '@/lib/api'
import Header from '@/components/header'
import { Button, Input, Textarea, Field, Spinner } from '@/components/ui'

export default function Dashboard() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.listProjects().then((r) => r.data.data),
  })

  const createMutation = useMutation({
    mutationFn: () => api.createProject(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] })
      setOpen(false)
      setForm({ name: '', description: '' })
      toast.success('Agent created')
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to create'),
  })

  return (
    <div className="min-h-full">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Your agents</h1>
            <p className="text-sm text-slate-400">Create an agent, give it a prompt, and start chatting.</p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> New agent
          </Button>
        </div>

        {isLoading ? (
          <div className="grid place-items-center py-20 text-slate-500"><Spinner /></div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 py-20 text-center">
            <Bot className="mx-auto text-slate-600" size={32} />
            <p className="mt-3 text-slate-400">No agents yet. Create your first one.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <div key={p._id} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-500/20 text-indigo-400">
                  <Bot size={20} />
                </div>
                <h3 className="mt-3 font-medium">{p.name}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-400">
                  {p.description || 'No description'}
                </p>
                <div className="mt-4 flex gap-2">
                  <Link to={`/projects/${p._id}/chat`} className="flex-1">
                    <Button className="w-full"><MessageSquare size={15} /> Chat</Button>
                  </Link>
                  <Link to={`/projects/${p._id}/settings`}>
                    <Button variant="outline"><Settings size={15} /></Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {open && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-black/60 px-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0f1420] p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold">New agent</h2>
            <div className="mt-4 space-y-4">
              <Field label="Name">
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Support bot" />
              </Field>
              <Field label="Description">
                <Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What does this agent do?" />
              </Field>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!form.name.trim() || createMutation.isPending} onClick={() => createMutation.mutate()}>
                {createMutation.isPending ? <Spinner /> : 'Create'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
