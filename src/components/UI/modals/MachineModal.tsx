import { Coffee } from 'lucide-react'
import Modal from '../Modal'
import StationOrders from './StationOrders'
import { useGameStore } from '../../../store/gameStore'
import { MACHINE_NAMES, getEffects } from '../../../systems/Economy/upgrades'

export default function MachineModal() {
  const up = useGameStore((s) => s.upgrades)
  const close = useGameStore((s) => s.closeModal)
  const eff = getEffects(up)
  return (
    <Modal title="Mesin Kopi" icon={<Coffee size={20} />} onClose={close} side>
      <div className="mb-3 text-xs font-bold text-mocha">{MACHINE_NAMES[up.machine]} - kecepatan x{eff.brewSpeed.toFixed(2)}</div>
      <StationOrders kind="drink" slots={eff.machineSlots} />
    </Modal>
  )
}
