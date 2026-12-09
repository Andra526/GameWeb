import { Btn, ProgressBar } from '../Bits'
import { useGameStore } from '../../../store/gameStore'
import { getRecipe, usesOf } from '../../../systems/Recipe/recipes'
import { getIngredient } from '../../../systems/Inventory/ingredients'
import { startBrew } from '../../../systems/Order/orders'

/** Isi panel mesin kopi (drink) atau dapur (food): slot yang berjalan + pesanan yang menunggu dibuat. */
export default function StationOrders({ kind, slots }: { kind: 'drink' | 'food'; slots: number }) {
  const customers = useGameStore((s) => s.customers)
  const brews = useGameStore((s) => s.brews)
  const inv = useGameStore((s) => s.inventory)
  const station = kind === 'drink' ? 'machine' : 'kitchen'
  const running = brews.filter((b) => b.station === station)
  const queue = customers.filter((c) => c.orderStatus === 'accepted' && getRecipe(c.recipeId).kind === kind)
  const full = running.length >= slots
  return (
    <>
      <div className="mb-2 text-xs font-bold text-mocha">Slot terpakai {running.length}/{slots}</div>
      {running.map((b) => {
        const c = customers.find((x) => x.id === b.customerId)
        return (
          <div key={b.customerId} className="mb-2 rounded-2xl bg-sage/40 p-3">
            <div className="font-extrabold">Membuat {getRecipe(b.recipeId).name}{c ? ` untuk ${c.name}` : ''}</div>
            <ProgressBar value={1 - b.remaining / b.total} className="mt-2" color="bg-mocha" />
          </div>
        )
      })}
      {queue.length === 0 && running.length === 0 && (
        <div className="py-3 text-center text-sm font-semibold text-mocha">Belum ada pesanan yang diterima. Terima dulu di kasir{kind === 'food' ? ' atau jendela drive-thru' : ''}.</div>
      )}
      {queue.map((c) => {
        const r = getRecipe(c.recipeId)
        return (
          <div key={c.id} className="mb-2 rounded-2xl bg-foam p-3 ring-1 ring-espresso/10">
            <div className="font-extrabold">{c.drive ? 'Drive - ' : ''}{c.name}: {r.name}</div>
            <div className="my-1.5 flex flex-wrap gap-1">
              {usesOf(r).map(([id, q]) => (
                <span key={id} className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${inv[id] >= q ? 'bg-sage/60' : 'bg-red-200 text-red-900'}`}>{getIngredient(id).name} {q}</span>
              ))}
            </div>
            <Btn className="w-full" disabled={full} onClick={() => startBrew(c.id)}>{kind === 'drink' ? 'Buat minuman' : 'Buat makanan'} ({r.time}s)</Btn>
          </div>
        )
      })}
    </>
  )
}
