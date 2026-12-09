import { useGameStore } from '../../store/gameStore'
import type { PayMethod } from '../../store/types'
import { formatClock } from '../../utils/format'
import { DRIVE_BAYS_Z, PICKUP_SPOTS, driveBay, getSeats } from '../../game/World/layout'
import { getEffects } from '../Economy/upgrades'
import { addTransaction, addXp, checkAchievements } from '../Economy/economy'
import { canMake, consume, missingFor } from '../Inventory/inventory'
import { getIngredient } from '../Inventory/ingredients'
import { getRecipe, recipeCost } from '../Recipe/recipes'
import { sfx } from '../Audio/audio'
import { commit, live, sendOut, sim } from './simState'

let receiptSeq = 0

/** Terima pesanan pelanggan yang berada paling depan (antrean kasir atau jendela drive-thru). */
export function acceptOrder(id: number, silent = false): boolean {
  const st = useGameStore.getState()
  const c = sim.byId.get(id)
  if (!c || c.orderStatus !== 'waiting') return false
  if (c.drive) {
    if (sim.driveQueue[0] !== id) return false
    let bay = -1
    for (let i = 0; i < DRIVE_BAYS_Z.length; i++) {
      if (!sim.bayOwner.has(i)) { bay = i; break }
    }
    if (bay < 0) {
      if (!silent) st.toast('Area tunggu drive-thru penuh. Serahkan pesanan yang sudah siap dulu.', 'warn')
      return false
    }
    sim.driveQueue.shift()
    sim.bayOwner.set(bay, id)
    c.pickupSpot = bay
    c.phase = 'toPickup'
    c.orderStatus = 'accepted'
    c.path = [driveBay(bay, c.x)]
  } else {
    if (sim.queue[0] !== id) return false
    let spot = -1
    for (let i = 0; i < PICKUP_SPOTS.length; i++) {
      if (!sim.pickupOwner.has(i)) { spot = i; break }
    }
    if (spot < 0) {
      if (!silent) st.toast('Area tunggu penuh. Serahkan pesanan yang sudah siap dulu.', 'warn')
      return false
    }
    sim.queue.shift()
    sim.pickupOwner.set(spot, id)
    c.pickupSpot = spot
    c.phase = 'toPickup'
    c.orderStatus = 'accepted'
    c.path = [PICKUP_SPOTS[spot]]
  }
  if (!silent) sfx('click')
  commit()
  return true
}

/** Mulai membuat pesanan: minuman di mesin kopi, makanan di dapur. Bahan langsung berkurang. */
export function startBrew(id: number, speedMult = 1, silent = false): boolean {
  const st = useGameStore.getState()
  const c = sim.byId.get(id)
  if (!c || c.orderStatus !== 'accepted') return false
  const recipe = getRecipe(c.recipeId)
  const station = recipe.kind === 'food' ? 'kitchen' : 'machine'
  const eff = getEffects(st.upgrades)
  const cap = station === 'machine' ? eff.machineSlots : eff.kitchenSlots
  if (cap <= 0) {
    if (!silent) st.toast('Dapur belum dipasang. Beli etalase dan oven di menu Upgrade.', 'warn')
    return false
  }
  if (sim.brews.filter((b) => b.station === station).length >= cap) {
    if (!silent) st.toast(station === 'machine' ? 'Semua slot mesin kopi sedang dipakai' : 'Semua oven sedang dipakai', 'warn')
    return false
  }
  if (!canMake(st.inventory, recipe)) {
    if (!silent) {
      const names = missingFor(st.inventory, recipe).map((i) => getIngredient(i).name).join(', ')
      st.toast(`Bahan kurang: ${names}. Beli di toko pemasok.`, 'warn')
      sfx('warn')
    }
    return false
  }
  consume(recipe)
  const total = recipe.time / ((station === 'machine' ? eff.brewSpeed : eff.foodSpeed) * speedMult)
  sim.brews.push({ customerId: id, recipeId: recipe.id, total, remaining: total, station })
  c.orderStatus = 'brewing'
  if (!silent) sfx('click')
  commit()
  return true
}

/** Serahkan pesanan, terima pembayaran, catat transaksi. */
export function serveOrder(id: number, method: PayMethod): boolean {
  const c = sim.byId.get(id)
  if (!c || c.orderStatus !== 'ready') return false
  const st = useGameStore.getState()
  const recipe = getRecipe(c.recipeId)
  const cost = recipeCost(recipe)
  const sat = Math.max(0, c.patience / c.maxPatience)
  let score = 3 + 2 * sat
  if (method !== c.payPref) score -= 0.6
  if (st.cleanliness < 50) score -= (50 - st.cleanliness) / 50
  score = Math.max(1, Math.min(5, score))
  const tip = score >= 4.4 ? Math.round((recipe.price * 0.1) / 500) * 500 : 0
  const fee = method === 'digital' ? Math.round(recipe.price * 0.007) : 0
  const gross = recipe.price + tip
  const profit = gross - fee - cost

  useGameStore.setState((s) => ({
    money: s.money + gross - fee,
    ratings: [...s.ratings, Math.round(score * 10) / 10].slice(-30),
    stats: {
      ...s.stats,
      revenue: s.stats.revenue + gross, fees: s.stats.fees + fee, cogs: s.stats.cogs + cost,
      sold: s.stats.sold + 1, daySold: s.stats.daySold + 1,
      dayRevenue: s.stats.dayRevenue + gross, dayProfit: s.stats.dayProfit + profit,
    },
  }))
  addTransaction({ type: 'sale', label: `${recipe.name} - ${c.name}${c.drive ? ' (drive-thru)' : ''}`, amount: gross, cost, method })
  if (fee > 0) addTransaction({ type: 'fee', label: 'Biaya admin pembayaran digital', amount: -fee })
  addXp(10 + Math.round(recipe.price / 2500))
  checkAchievements()

  const now = useGameStore.getState()
  st.showReceipt({
    id: ++receiptSeq, customer: c.name, item: recipe.name, price: recipe.price, tip, fee, method, cost, profit,
    time: formatClock(now.clock), day: now.day,
  })
  sfx('coin')

  c.orderStatus = 'none'
  const zMax = getEffects(now.upgrades).room.zMax
  for (const [k, v] of Array.from(sim.pickupOwner)) if (v === c.id) sim.pickupOwner.delete(k)
  for (const [k, v] of Array.from(sim.bayOwner)) if (v === c.id) sim.bayOwner.delete(k)
  const canSit = !c.drive && c.dineIn && now.cleanliness >= 25
  const free = canSit ? getSeats(now.layout.tables).filter((s) => !sim.seatOwner.has(s.id)) : []
  const dirt = c.drive ? 0.5 : free.length > 0 ? 3 : 1
  useGameStore.setState((s) => ({ cleanliness: Math.max(0, s.cleanliness - dirt) }))
  if (free.length > 0) {
    const seat = free[Math.floor(Math.random() * free.length)]
    sim.seatOwner.set(seat.id, c.id)
    c.seatId = seat.id
    c.seatRot = seat.rot
    c.phase = 'toSeat'
    c.path = [{ x: seat.x, z: seat.z }]
  } else {
    sendOut(c, zMax)
  }
  commit()
  return true
}
