import { ChefHat } from 'lucide-react'
import Modal from '../Modal'
import StationOrders from './StationOrders'
import { useGameStore } from '../../../store/gameStore'
import { getEffects } from '../../../systems/Economy/upgrades'

export default function KitchenModal() {
  const up = useGameStore((s) => s.upgrades)
  const close = useGameStore((s) => s.closeModal)
  const eff = getEffects(up)
  return (
    <Modal title="Dapur Roti" icon={<ChefHat size={20} />} onClose={close} side>
      <div className="mb-3 text-xs font-bold text-mocha">{up.kitchen} oven - kecepatan x{eff.foodSpeed.toFixed(2)}</div>
      <StationOrders kind="food" slots={eff.kitchenSlots} />
    </Modal>
  )
}
