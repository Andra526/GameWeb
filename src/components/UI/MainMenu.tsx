import { useState } from 'react'
import { Coffee, FolderOpen, Play, Settings } from 'lucide-react'
import { useGameStore } from '../../store/gameStore'
import { hasSave } from '../../systems/SaveSystem'

export default function MainMenu() {
  const startNewGame = useGameStore((s) => s.startNewGame)
  const continueGame = useGameStore((s) => s.continueGame)
  const openModal = useGameStore((s) => s.openModal)
  const [canContinue] = useState(() => hasSave())
  const newGame = () => {
    if (canContinue && !window.confirm('Mulai game baru? Save lama akan tertimpa saat kamu menyimpan.')) return
    startNewGame()
  }
  return (
    <div className="flex h-full items-center justify-center bg-gradient-to-br from-espresso via-mocha to-espresso p-4">
      <div className="animate-pop w-[min(92vw,420px)] rounded-3xl bg-cream p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-sage text-espresso"><Coffee size={44} /></div>
        <h1 className="text-3xl font-extrabold text-espresso">Coffee Shop</h1>
        <p className="mb-2 text-lg font-bold tracking-widest text-mocha">SIMULATOR 3D</p>
        <p className="mb-6 text-sm font-semibold text-espresso/70">Modal awal Rp1.000.000. Layani pelanggan, kembangkan kedaimu.</p>
        <button onClick={newGame} className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-espresso px-4 py-3 font-bold text-cream transition hover:scale-[1.02] hover:bg-mocha"><Play size={18} />New Game</button>
        <button onClick={() => continueGame()} disabled={!canContinue} className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-espresso px-4 py-3 font-bold text-espresso transition enabled:hover:scale-[1.02] enabled:hover:bg-sage disabled:cursor-not-allowed disabled:opacity-40"><FolderOpen size={18} />Continue</button>
        <button onClick={() => openModal('settings')} className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-mocha hover:bg-espresso/10"><Settings size={16} />Pengaturan</button>
      </div>
    </div>
  )
}
