import { useGameStore } from '../../store/gameStore'
import { getRecipe } from '../../systems/Recipe/recipes'
import { formatRupiah } from '../../utils/format'
import { ProgressBar } from './Bits'
import type { OrderStatus } from '../../store/types'

const LABEL: Record<OrderStatus, { t: string; c: string }> = {
  none: { t: '', c: '' },
  waiting: { t: 'Baru - terima di kasir', c: 'bg-amber-200 text-amber-900' },
  accepted: { t: 'Antre dibuat', c: 'bg-latte text-espresso' },
  brewing: { t: 'Sedang dibuat', c: 'bg-mocha text-cream' },
  ready: { t: 'Siap - bayar di kasir', c: 'bg-sage text-espresso' },
}
const ORDER: OrderStatus[] = ['ready', 'waiting', 'brewing', 'accepted']

export default function OrdersPanel() {
  const customers = useGameStore((s) => s.customers)
  const orders = customers.filter((c) => c.orderStatus !== 'none').sort((a, b) => ORDER.indexOf(a.orderStatus) - ORDER.indexOf(b.orderStatus))
  const queued = customers.filter((c) => c.phase === 'queued' || c.phase === 'enter').length
  return (
    <div className="absolute right-4 top-40 w-64 rounded-2xl bg-cream/95 p-3 shadow-lg">
      <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-espresso">
        <span>Daftar pesanan ({orders.length})</span>
        <span className="text-xs font-semibold text-mocha">Antrean {queued}</span>
      </div>
      {orders.length === 0 && <div className="py-2 text-xs font-semibold text-mocha">Menunggu pelanggan berikutnya...</div>}
      <div className="flex max-h-72 flex-col gap-2 overflow-hidden">
        {orders.map((c) => {
          const r = getRecipe(c.recipeId)
          return (
            <div key={c.id} className="rounded-xl bg-foam p-2 ring-1 ring-espresso/10">
              <div className="flex items-center justify-between text-xs font-bold text-espresso">
                <span>{c.drive ? 'Drive - ' : ''}{c.name} - {r.name}</span><span>{formatRupiah(r.price)}</span>
              </div>
              <div className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${LABEL[c.orderStatus].c}`}>{LABEL[c.orderStatus].t}</div>
              <ProgressBar value={c.patience / c.maxPatience} className="mt-1.5 h-1.5" color={c.patience / c.maxPatience > 0.4 ? 'bg-sage' : 'bg-red-500'} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
