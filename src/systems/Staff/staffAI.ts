import { useGameStore } from '../../store/gameStore'
import type { Customer, Staff } from '../../store/types'
import { INGREDIENTS } from '../Inventory/ingredients'
import { canMake, restockAuto, stockStatus } from '../Inventory/inventory'
import { getRecipe, usesOf } from '../Recipe/recipes'
import { acceptOrder, serveOrder, startBrew } from '../Order/orders'
import { sim } from '../Order/simState'
import { ROLES, ratingOf, setReleaseHook, staffSpeed } from './staff'

setReleaseHook((id) => { sim.staffTimers.delete(id) })

function tire(s: Staff, amount: number): void {
  const before = s.energy
  const after = Math.max(0, before - amount)
  useGameStore.setState((st) => ({ staff: st.staff.map((x) => (x.id === s.id ? { ...x, energy: after } : x)) }))
  if (before >= 25 && after < 25) {
    useGameStore.getState().toast(`${s.name} (${ROLES[s.role].name}) kelelahan dan bekerja lebih lambat`, 'warn')
  }
}

const urgency = (c: Customer): number => c.patience / c.maxPatience

/** Pesanan siap diserahkan, lalu terima pesanan baru di depan antrean (jalur biasa atau drive-thru). */
function serveOrAccept(drive: boolean): boolean {
  const ready = sim.list.find((c) => c.drive === drive && c.orderStatus === 'ready')
  if (ready) return serveOrder(ready.id, ready.payPref)
  const queue = drive ? sim.driveQueue : sim.queue
  if (queue.length > 0) {
    const front = sim.byId.get(queue[0])
    if (front && front.orderStatus === 'waiting') return acceptOrder(front.id, true)
  }
  return false
}

/** Dipanggil tiap frame oleh simulasi (hanya saat waktu berjalan). Tiap karyawan bekerja sendiri-sendiri. */
export function tickStaff(dt: number): void {
  const st = useGameStore.getState()
  for (const s of st.staff) {
    const cd = sim.staffTimers.get(s.id) ?? 0
    if (cd > 0) {
      sim.staffTimers.set(s.id, cd - dt)
      continue
    }
    const f = staffSpeed(s)

    if (s.role === 'cashier' || s.role === 'driver') {
      if (serveOrAccept(s.role === 'driver')) {
        tire(s, 1.2)
        sim.staffTimers.set(s.id, 2.2 / f)
      }
    } else if (s.role === 'barista' || s.role === 'baker') {
      const kind = s.role === 'barista' ? 'drink' : 'food'
      const next = sim.list
        .filter((c) => c.orderStatus === 'accepted' && getRecipe(c.recipeId).kind === kind && canMake(st.inventory, getRecipe(c.recipeId)))
        .sort((a, b) => urgency(a) - urgency(b))[0]
      if (next && startBrew(next.id, f, true)) {
        tire(s, 2.5)
        sim.staffTimers.set(s.id, 0.5)
      }
    } else if (s.role === 'cleaner') {
      const clean = useGameStore.getState().cleanliness
      if (clean < 97) {
        useGameStore.setState({ cleanliness: Math.min(100, clean + 10) })
        tire(s, 1)
        sim.staffTimers.set(s.id, 5 / f)
      } else {
        sim.staffTimers.set(s.id, 2)
      }
    } else {
      const used = new Set<string>()
      for (const id of st.upgrades.recipes) for (const [i] of usesOf(getRecipe(id))) used.add(i)
      const need = INGREDIENTS.filter((i) => used.has(i.id) && stockStatus(st.inventory, i.id) !== 'ok')
        .sort((a, b) => (stockStatus(st.inventory, a.id) === 'empty' ? 0 : 1) - (stockStatus(st.inventory, b.id) === 'empty' ? 0 : 1))
      if (need.length > 0 && restockAuto(need[0].id)) {
        tire(s, 2)
        useGameStore.getState().toast(`${s.name} membeli ${need[0].name} (restok otomatis)`, 'info')
        sim.staffTimers.set(s.id, 4 / f)
      } else {
        sim.staffTimers.set(s.id, 2)
      }
    }
  }
}

export { ratingOf }
