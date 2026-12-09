import { Banknote, Car, Smartphone } from 'lucide-react'
import Modal from '../Modal'
import { Btn, ProgressBar } from '../Bits'
import { useGameStore } from '../../../store/gameStore'
import { getRecipe } from '../../../systems/Recipe/recipes'
import { acceptOrder, serveOrder } from '../../../systems/Order/orders'
import { formatRupiah } from '../../../utils/format'

export default function DriveModal() {
  const customers = useGameStore((s) => s.customers)
  const close = useGameStore((s) => s.closeModal)
  const orders = customers.filter((c) => c.drive && c.orderStatus !== 'none')
  const waiting = orders.filter((c) => c.orderStatus === 'waiting')
  const ready = orders.filter((c) => c.orderStatus === 'ready')
  const busy = orders.filter((c) => c.orderStatus === 'accepted' || c.orderStatus === 'brewing')
  const lane = customers.filter((c) => c.drive && c.phase !== 'leaving').length
  return (
    <Modal title="Drive-thru" icon={<Car size={20} />} onClose={close} side>
      <div className="mb-2 text-xs font-bold text-mocha">Mobil di jalur: {lane}</div>
      {orders.length === 0 && <div className="py-3 text-center text-sm font-semibold text-mocha">Belum ada pesanan drive-thru. Mobil berikutnya sebentar lagi datang.</div>}
      {waiting.map((c) => (
        <div key={c.id} className="mb-2 rounded-2xl bg-foam p-3 ring-1 ring-espresso/10">
          <div className="font-extrabold">Mobil {c.name} di jendela</div>
          <div className="text-sm font-semibold">{getRecipe(c.recipeId).name} - {formatRupiah(getRecipe(c.recipeId).price)}</div>
          <div className="mb-2 text-xs font-semibold text-mocha">Suka bayar {c.payPref === 'cash' ? 'tunai' : 'digital'}</div>
          <Btn variant="sage" className="w-full" onClick={() => acceptOrder(c.id)}>Terima pesanan</Btn>
        </div>
      ))}
      {ready.map((c) => (
        <div key={c.id} className="mb-2 rounded-2xl bg-sage/40 p-3 ring-1 ring-espresso/10">
          <div className="font-extrabold">Siap diserahkan: {c.name}</div>
          <div className="text-sm font-semibold">{getRecipe(c.recipeId).name} - {formatRupiah(getRecipe(c.recipeId).price)}</div>
          <div className="mb-2 text-xs font-semibold text-mocha">Pelanggan lebih suka {c.payPref === 'cash' ? 'tunai' : 'digital'}</div>
          <div className="grid grid-cols-2 gap-2">
            <Btn onClick={() => serveOrder(c.id, 'cash')}><Banknote size={15} />Tunai</Btn>
            <Btn onClick={() => serveOrder(c.id, 'digital')}><Smartphone size={15} />Digital</Btn>
          </div>
        </div>
      ))}
      {busy.map((c) => (
        <div key={c.id} className="mb-2 rounded-2xl bg-foam p-3 text-sm ring-1 ring-espresso/10">
          <div className="font-bold">{c.name}: {getRecipe(c.recipeId).name}</div>
          <div className="text-xs font-semibold text-mocha">{c.orderStatus === 'brewing' ? 'Sedang dibuat' : 'Menunggu dibuat'}</div>
          <ProgressBar value={c.patience / c.maxPatience} className="mt-1 h-1.5" />
        </div>
      ))}
    </Modal>
  )
}
