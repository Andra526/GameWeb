import { Settings } from 'lucide-react'
import Modal from '../Modal'
import { useGameStore } from '../../../store/gameStore'
import { sfx } from '../../../systems/Audio/audio'

const CONTROLS: [string, string][] = [
  ['W A S D / Panah', 'Gerak'], ['Shift', 'Lari'], ['E', 'Interaksi dengan stasiun / tutup panel'],
  ['Z / X atau seret mouse', 'Putar kamera'], ['Scroll', 'Zoom kamera'],
  ['I / U / R / H', 'Inventaris / Upgrade / Laporan / Karyawan'], ['C / N', 'Dekor dan perabot / Bisnis dan cabang'], ['F', 'Bersihkan kedai'], ['O', 'Buka / tutup warung'], ['B', 'Belanja stok jarak jauh (saat tutup)'], ['Esc atau P', 'Jeda'],
]

export default function SettingsModal() {
  const settings = useGameStore((s) => s.settings)
  const set = useGameStore((s) => s.setSettings)
  const screen = useGameStore((s) => s.screen)
  const open = useGameStore((s) => s.openModal)
  const close = useGameStore((s) => s.closeModal)
  const back = () => (screen === 'playing' ? open('pause') : close())
  const slider = (label: string, key: 'music' | 'sfx') => (
    <label className="block">
      <div className="mb-1 flex justify-between text-sm font-bold"><span>{label}</span><span>{Math.round(settings[key] * 100)}%</span></div>
      <input type="range" min={0} max={1} step={0.05} value={settings[key]} className="w-full"
        onChange={(e) => set({ [key]: Number(e.target.value) })} onMouseUp={() => key === 'sfx' && sfx('coin')} />
    </label>
  )
  return (
    <Modal title="Pengaturan" icon={<Settings size={20} />} onClose={back}>
      <div className="flex flex-col gap-4">
        {slider('Volume musik', 'music')}
        {slider('Volume efek suara', 'sfx')}
        <div>
          <h3 className="mb-2 font-extrabold text-mocha">Kontrol</h3>
          <div className="flex flex-col gap-1">
            {CONTROLS.map(([k, v]) => (
              <div key={k} className="flex justify-between rounded-lg bg-foam px-3 py-1.5 text-sm"><kbd className="font-extrabold">{k}</kbd><span className="font-semibold">{v}</span></div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  )
}
