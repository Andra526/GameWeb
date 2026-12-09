import type { ReactNode } from 'react'
import { X } from 'lucide-react'

export default function Modal({ title, icon, onClose, children, wide, side }: {
  title: string
  icon?: ReactNode
  onClose: () => void
  children: ReactNode
  wide?: boolean
  side?: boolean
}) {
  const panel = (
    <div className={`animate-pop pointer-events-auto flex max-h-[86vh] w-full flex-col rounded-3xl bg-cream text-espresso shadow-2xl ring-1 ring-espresso/10 ${side ? 'max-w-sm' : wide ? 'max-w-3xl' : 'max-w-xl'}`}>
      <div className="flex items-center justify-between border-b border-espresso/10 px-5 py-3">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">{icon}{title}</h2>
        <button onClick={onClose} aria-label="Tutup" className="rounded-full p-1.5 hover:bg-espresso/10"><X size={20} /></button>
      </div>
      <div className="overflow-y-auto p-4">{children}</div>
    </div>
  )
  if (side) return <div className="pointer-events-none absolute inset-y-0 right-0 z-30 flex items-center p-4 pt-24">{panel}</div>
  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-espresso/55 p-4 backdrop-blur-sm"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      {panel}
    </div>
  )
}
