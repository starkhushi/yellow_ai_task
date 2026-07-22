import { cn } from '@/lib/utils'

export const Button = ({ className, variant = 'primary', ...props }) => {
  const variants = {
    primary: 'bg-indigo-500 hover:bg-indigo-400 text-white',
    ghost: 'bg-transparent hover:bg-white/5 text-slate-300',
    danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-400',
    outline: 'border border-white/10 hover:bg-white/5 text-slate-200',
  }
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export const Input = ({ className, ...props }) => (
  <input
    className={cn(
      'w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-indigo-400 placeholder:text-slate-500',
      className
    )}
    {...props}
  />
)

export const Textarea = ({ className, ...props }) => (
  <textarea
    className={cn(
      'w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-indigo-400 placeholder:text-slate-500 resize-none',
      className
    )}
    {...props}
  />
)

export const Field = ({ label, children }) => (
  <label className="block space-y-1.5">
    <span className="text-xs font-medium text-slate-400">{label}</span>
    {children}
  </label>
)

export const Spinner = ({ className }) => (
  <span
    className={cn(
      'inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent',
      className
    )}
  />
)
