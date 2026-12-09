import { ShoppingCart } from 'lucide-react'
import Modal from '../Modal'
import { Btn } from '../Bits'
import { useGameStore } from '../../../store/gameStore'
import { INGREDIENTS } from '../../../systems/Inventory/ingredients'
import { buyIngredient } from '../../../systems/Inventory/inventory'
import { sfx } from '../../../systems/Audio/audio'
import { formatRupiah } from '../../../utils/format'

export default function SupplierModal() {
  const money = useGameStore((s) => s.money)
  const inv = useGameStore((s) => s.inventory)
  const close = useGameStore((s) => s.closeModal)
  const toast = useGameStore((s) => s.toast)
  const buy = (id: (typeof INGREDIENTS)[number]['id'], n: number) => {
    if (buyIngredient(id, n)) { sfx('coin'); toast('Pembelian berhasil', 'success') }
  }
  return (
    <Modal title="Toko Pemasok" icon={<ShoppingCart size={20} />} onClose={close} wide>
      <div className="mb-3 rounded-xl bg-sage/40 px-3 py-2 text-sm font-bold">Saldo: {formatRupiah(money)}</div>
      <div className="flex flex-col gap-2">
        {INGREDIENTS.map((i) => (
          <div key={i.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-foam p-3 ring-1 ring-espresso/10">
            <span className="h-8 w-8 rounded-lg ring-1 ring-espresso/20" style={{ background: i.color }} />
            <div className="min-w-32 flex-1">
              <div className="font-extrabold">{i.name}</div>
              <div className="text-xs font-semibold text-mocha">{i.packLabel} - {formatRupiah(i.packPrice)} - stok {Math.floor(inv[i.id])} {i.unit}</div>
            </div>
            <Btn variant="sage" disabled={money < i.packPrice} onClick={() => buy(i.id, 1)}>Beli 1</Btn>
            <Btn disabled={money < i.packPrice * 5} onClick={() => buy(i.id, 5)}>Beli 5</Btn>
          </div>
        ))}
      </div>
    </Modal>
  )
}
