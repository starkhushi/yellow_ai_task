import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { Bot, LogOut } from 'lucide-react'

import { logout } from '@/store/slices/auth-slice'

export default function Header() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector((s) => s.auth.user)

  return (
    <header className="sticky top-0 z-10 border-b border-white/10 bg-[#0b0f1a]/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-500/20 text-indigo-400">
            <Bot size={18} />
          </span>
          AgentHub
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-400 sm:inline">{user?.fullName}</span>
          <button
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-slate-400 hover:bg-white/5 hover:text-slate-200"
            onClick={() => {
              dispatch(logout())
              navigate('/auth')
            }}
          >
            <LogOut size={15} /> Logout
          </button>
        </div>
      </div>
    </header>
  )
}
