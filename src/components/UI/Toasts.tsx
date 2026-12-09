import { useGameStore } from '../../store/gameStore'

const TONE = { info: 'bg-cream text-espresso', success: 'bg-sage text-espresso', warn: 'bg-amber-300 text-espresso' }

export default function Toasts() {
  const toasts = useGameStore((s) => s.toasts)
  return (
    <div className="pointer-events-none absolute left-1/2 top-24 z-50 flex w-[min(92vw,460px)] -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((t) => (
        <div key={t.id} className={`animate-pop rounded-2xl px-4 py-2 text-center text-sm font-bold shadow-xl ring-1 ring-espresso/15 ${TONE[t.kind]}`}>{t.text}</div>
      ))}
    </div>
  )
}
