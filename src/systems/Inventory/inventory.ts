import { useGameStore } from '../../store/gameStore'
import type { IngredientId, Inventory } from '../../store/types'
import { RECIPES, usesOf, type Recipe } from '../Recipe/recipes'
import { getIngredient } from './ingredients'
import { spendMoney } from '../Economy/economy'

export const canMake = (inv: Inventory, r: Recipe): boolean =>
  usesOf(r).every(([id, q]) => inv[id] >= q)

export const missingFor = (inv: Inventory, r: Recipe): IngredientId[] =>
  usesOf(r).filter(([id, q]) => inv[id] < q).map(([id]) => id)

export const servingsLeft = (inv: Inventory, r: Recipe): number =>
  Math.min(...usesOf(r).map(([id, q]) => Math.floor(inv[id] / q)))

/** Pemakaian terbesar satu bahan dalam satu porsi (untuk indikator stok). */
const MAX_USE: Record<string, number> = {}
for (const r of RECIPES) for (const [id, q] of usesOf(r)) MAX_USE[id] = Math.max(MAX_USE[id] ?? 0, q)

export type StockStatus = 'ok' | 'low' | 'empty'
export function stockStatus(inv: Inventory, id: IngredientId): StockStatus {
  const need = MAX_USE[id] ?? 1
  if (inv[id] < need) return 'empty'
  if (inv[id] < need * 5) return 'low'
  return 'ok'
}

export function consume(r: Recipe): void {
  useGameStore.setState((s) => {
    const inv = { ...s.inventory }
    for (const [id, q] of usesOf(r)) inv[id] = Math.max(0, inv[id] - q)
    return { inventory: inv }
  })
}

export function buyIngredient(id: IngredientId, packs: number): boolean {
  const ing = getIngredient(id)
  if (!spendMoney(ing.packPrice * packs, 'purchase', `Beli ${ing.name} x${packs}`)) return false
  useGameStore.setState((s) => ({
    inventory: { ...s.inventory, [id]: s.inventory[id] + ing.packQty * packs },
  }))
  return true
}

/** Dipakai staf gudang: beli 1 kemasan dengan biaya tambahan 10%. Sisakan minimal Rp50.000. */
export function restockAuto(id: IngredientId): boolean {
  const ing = getIngredient(id)
  const cost = Math.ceil(ing.packPrice * 1.1)
  if (useGameStore.getState().money - cost < 50000) return false
  if (!spendMoney(cost, 'purchase', `Restok otomatis ${ing.name}`)) return false
  useGameStore.setState((s) => ({ inventory: { ...s.inventory, [id]: s.inventory[id] + ing.packQty } }))
  return true
}
