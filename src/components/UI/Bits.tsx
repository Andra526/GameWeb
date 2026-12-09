import type { ReactNode } from 'react'
import { sfx } from '../../systems/Audio/audio'

export function Btn({ children, onClick, disabled, variant = 'primary', className = '' }: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  variant?: 'primary' | 'sage' | 'ghost'
  className?: string
}) {
  const v =
    variant === 'primary' ? 'bg-espresso text-cream hover:bg-mocha'
    : variant === 'sage' ? 'bg-sage text-espresso hover:bg-sage/80'
    : 'border-2 border-espresso/30 text-espresso hover:bg-espresso/10'
  return (
    <button
      disabled={disabled}
      onClick={() => { sfx('click'); onClick?.() }}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${v} ${className}`}
    >
      {children}
    </button>
  )
}

export function ProgressBar({ value, color = 'bg-sage', className = '' }: { value: number; color?: string; className?: string }) {
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-espresso/15 ${className}`}>
      <div className={`h-full rounded-full transition-all duration-300 ${color}`} style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  )
}

export function Stat({ label, value, tone = '' }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-2xl bg-foam p-3 ring-1 ring-espresso/10">
      <div className="text-xs font-semibold text-mocha">{label}</div>
      <div className={`text-lg font-extrabold ${tone}`}>{value}</div>
    </div>
  )
}
