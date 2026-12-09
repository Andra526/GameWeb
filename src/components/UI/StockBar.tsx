import { useGameStore } from '../../store/gameStore'
import { INGREDIENTS } from '../../systems/Inventory/ingredients'
import { stockStatus } from '../../systems/Inventory/inventory'

const DOT = { ok: 'bg-sagedark', low: 'bg-amber-500', empty: 'bg-red-500' }

export default function StockBar() {
  const inv = useGameStore((s) => s.inventory)
  return (
    <div className="absolute bottom-3 left-4 flex max-w-[60vw] flex-wrap gap-1.5">
      {INGREDIENTS.map((i) => (
        <div key={i.id} className="flex items-center gap-1.5 rounded-full bg-cream/95 px-2.5 py-1 text-xs font-bold text-espresso shadow">
          <span className={`h-2.5 w-2.5 rounded-full ${DOT[stockStatus(inv, i.id)]}`} />
          {i.name} {Math.floor(inv[i.id])}{i.unit}
        </div>
      ))}
    </div>
  )
}
