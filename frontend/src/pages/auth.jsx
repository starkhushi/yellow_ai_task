import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Navigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Bot } from 'lucide-react'

import { api } from '@/lib/api'
import { setAuth } from '@/store/slices/auth-slice'
import { Button, Input, Field, Spinner } from '@/components/ui'

export default function AuthPage() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isAuth = useSelector((s) => s.auth.isAuth)
  if (isAuth) return <Navigate to="/" replace />

  const isLogin = mode === 'login'
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = isLogin
        ? await api.login({ email: form.email, password: form.password })
        : await api.register(form)
      dispatch(setAuth(res.data.data))
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-full grid place-items-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-500/20 text-indigo-400">
            <Bot size={26} />
          </div>
          <h1 className="mt-3 text-2xl font-semibold">AgentHub</h1>
          <p className="text-sm text-slate-400">Build and chat with your own AI agents</p>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          {!isLogin && (
            <Field label="Full name">
              <Input required value={form.fullName} onChange={update('fullName')} placeholder="Ada Lovelace" />
            </Field>
          )}
          <Field label="Email">
            <Input required type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" />
          </Field>
          <Field label="Password">
            <Input required type="password" value={form.password} onChange={update('password')} placeholder="••••••••" />
          </Field>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? <Spinner /> : isLogin ? 'Log in' : 'Create account'}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-400">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            className="font-medium text-indigo-400 hover:underline"
            onClick={() => setMode(isLogin ? 'register' : 'login')}
          >
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </p>
      </div>
    </div>
  )
}
