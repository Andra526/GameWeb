import { useState } from 'react'
import { Package } from 'lucide-react'
import Modal from '../Modal'
import { ProgressBar } from '../Bits'
import { useGameStore } from '../../../store/gameStore'
import { INGREDIENTS } from '../../../systems/Inventory/ingredients'
import { servingsLeft, stockStatus } from '../../../systems/Inventory/inventory'
import { RECIPES, recipeCost, usesOf } from '../../../systems/Recipe/recipes'
import { getIngredient } from '../../../systems/Inventory/ingredients'
import { formatRupiah } from '../../../utils/format'

export default function InventoryModal() {
  const inv = useGameStore((s) => s.inventory)
  const unlocked = useGameStore((s) => s.upgrades.recipes)
  const close = useGameStore((s) => s.closeModal)
  const [tab, setTab] = useState<'stock' | 'menu'>('stock')
  const tabBtn = (t: 'stock' | 'menu', label: string) => (
    <button onClick={() => setTab(t)} className={`rounded-xl px-4 py-1.5 text-sm font-bold ${tab === t ? 'bg-espresso text-cream' : 'bg-foam text-espresso'}`}>{label}</button>
  )
  const color = { ok: 'bg-sage', low: 'bg-amber-400', empty: 'bg-red-500' }
  return (
    <Modal title="Inventaris" icon={<Package size={20} />} onClose={close} wide>
      <div className="mb-3 flex gap-2">{tabBtn('stock', 'Stok bahan')}{tabBtn('menu', 'Menu dan resep')}</div>
      {tab === 'stock' ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {INGREDIENTS.map((i) => {
            const s = stockStatus(inv, i.id)
            return (
              <div key={i.id} className="rounded-2xl bg-foam p-3 ring-1 ring-espresso/10">
                <div className="flex justify-between font-extrabold"><span>{i.name}</span><span>{Math.floor(inv[i.id])} {i.unit}</span></div>
                <ProgressBar value={inv[i.id] / i.packQty} color={color[s]} className="mt-2" />
                <div className="mt-1 text-xs font-semibold text-mocha">{s === 'empty' ? 'Habis - beli di toko pemasok' : s === 'low' ? 'Stok menipis' : 'Stok aman'}</div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {RECIPES.map((r) => {
            const open = unlocked.includes(r.id)
            const cost = recipeCost(r)
            return (
              <div key={r.id} className={`rounded-2xl bg-foam p-3 ring-1 ring-espresso/10 ${open ? '' : 'opacity-50'}`}>
                <div className="flex justify-between font-extrabold"><span>{r.name}{open ? '' : ' (terkunci)'}</span><span>{formatRupiah(r.price)}</span></div>
                <div className="text-xs font-semibold text-mocha">
                  Waktu {r.time}s - Biaya {formatRupiah(cost)} - Untung {formatRupiah(r.price - cost)}{open ? ` - bisa dibuat ${servingsLeft(inv, r)}x` : ''}
                </div>
                <div className="mt-1 text-xs">{usesOf(r).map(([id, q]) => `${getIngredient(id).name} ${q}${getIngredient(id).unit}`).join(', ')}</div>
              </div>
            )
          })}
        </div>
      )}
    </Modal>
  )
}
