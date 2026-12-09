import type { IngredientId, RecipeId } from '../../store/types'
import { unitCost } from '../Inventory/ingredients'

export interface Recipe {
  id: RecipeId
  name: string
  kind: 'drink' | 'food'
  price: number
  time: number
  uses: Partial<Record<IngredientId, number>>
  color: string
}

export const RECIPES: Recipe[] = [
  { id: 'espresso', name: 'Espresso', kind: 'drink', price: 15000, time: 5, uses: { coffee: 18, cup: 1, lid: 1 }, color: '#3b2a20' },
  { id: 'americano', name: 'Americano', kind: 'drink', price: 18000, time: 6, uses: { coffee: 18, sugar: 3, cup: 1, lid: 1 }, color: '#4b3426' },
  { id: 'cappuccino', name: 'Cappuccino', kind: 'drink', price: 25000, time: 8, uses: { coffee: 18, milk: 100, sugar: 5, cup: 1, lid: 1 }, color: '#a9784f' },
  { id: 'latte', name: 'Cafe Latte', kind: 'drink', price: 26000, time: 8, uses: { coffee: 18, milk: 150, sugar: 5, cup: 1, lid: 1 }, color: '#c49a6c' },
  { id: 'mocha', name: 'Mocha', kind: 'drink', price: 30000, time: 10, uses: { coffee: 18, milk: 120, chocolate: 20, sugar: 5, cup: 1, lid: 1 }, color: '#5a3a28' },
  { id: 'iced', name: 'Iced Coffee', kind: 'drink', price: 24000, time: 7, uses: { coffee: 18, ice: 150, milk: 50, sugar: 10, cup: 1, lid: 1 }, color: '#7a5a43' },
  { id: 'caramel', name: 'Caramel Latte', kind: 'drink', price: 32000, time: 10, uses: { coffee: 18, milk: 150, syrup: 20, cup: 1, lid: 1 }, color: '#c98a2b' },
  { id: 'donut', name: 'Donat', kind: 'food', price: 12000, time: 4, uses: { flour: 60, sugar: 15, butter: 10, egg: 1, box: 1 }, color: '#c98a2b' },
  { id: 'bread', name: 'Roti', kind: 'food', price: 14000, time: 5, uses: { flour: 80, sugar: 10, butter: 15, egg: 1, box: 1 }, color: '#d9a35f' },
  { id: 'croissant', name: 'Croissant', kind: 'food', price: 22000, time: 7, uses: { flour: 70, butter: 40, sugar: 10, egg: 1, box: 1 }, color: '#e0b05a' },
  { id: 'sandwich', name: 'Sandwich', kind: 'food', price: 28000, time: 8, uses: { flour: 100, butter: 10, egg: 1, filling: 50, box: 1 }, color: '#c97a5a' },
]

export const getRecipe = (id: RecipeId): Recipe => RECIPES.find((r) => r.id === id)!

export const usesOf = (r: Recipe): [IngredientId, number][] =>
  Object.entries(r.uses) as [IngredientId, number][]

export const recipeCost = (r: Recipe): number =>
  Math.round(usesOf(r).reduce((sum, [id, q]) => sum + unitCost(id) * q, 0))
