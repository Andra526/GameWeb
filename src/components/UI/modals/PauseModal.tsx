import { LogOut, Pause, Play, Save, Settings } from 'lucide-react'
import Modal from '../Modal'
import { Btn } from '../Bits'
import { useGameStore } from '../../../store/gameStore'

export default function PauseModal() {
  const close = useGameStore((s) => s.closeModal)
  const save = useGameStore((s) => s.save)
  const open = useGameStore((s) => s.openModal)
  const back = useGameStore((s) => s.backToMenu)
  return (
    <Modal title="Jeda" icon={<Pause size={20} />} onClose={close}>
      <div className="flex flex-col gap-2">
        <Btn onClick={close}><Play size={16} />Lanjutkan</Btn>
        <Btn variant="sage" onClick={() => save()}><Save size={16} />Simpan game</Btn>
        <Btn variant="ghost" onClick={() => open('settings')}><Settings size={16} />Pengaturan audio dan kontrol</Btn>
        <Btn variant="ghost" onClick={() => { save(true); back() }}><LogOut size={16} />Simpan dan ke menu utama</Btn>
      </div>
    </Modal>
  )
}
