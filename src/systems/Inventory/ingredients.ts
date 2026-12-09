import type { IngredientId, Inventory } from '../../store/types'

export interface Ingredient {
  id: IngredientId
  name: string
  unit: string
  packQty: number
  packPrice: number
  packLabel: string
  color: string
}

export const INGREDIENTS: Ingredient[] = [
  { id: 'coffee', name: 'Biji kopi', unit: 'g', packQty: 500, packPrice: 75000, packLabel: 'Kantong 500 g', color: '#6f4e37' },
  { id: 'milk', name: 'Susu', unit: 'ml', packQty: 1000, packPrice: 18000, packLabel: 'Karton 1 liter', color: '#e8e2d4' },
  { id: 'sugar', name: 'Gula', unit: 'g', packQty: 1000, packPrice: 15000, packLabel: 'Pak 1 kg', color: '#f7f3ea' },
  { id: 'ice', name: 'Es batu', unit: 'g', packQty: 2000, packPrice: 10000, packLabel: 'Plastik 2 kg', color: '#bfe3f0' },
  { id: 'chocolate', name: 'Cokelat', unit: 'g', packQty: 500, packPrice: 45000, packLabel: 'Bubuk 500 g', color: '#4a2c1a' },
  { id: 'syrup', name: 'Sirup', unit: 'ml', packQty: 750, packPrice: 60000, packLabel: 'Botol 750 ml', color: '#c98a2b' },
  { id: 'cup', name: 'Gelas', unit: 'pcs', packQty: 50, packPrice: 25000, packLabel: 'Isi 50 pcs', color: '#ffffff' },
  { id: 'lid', name: 'Tutup gelas', unit: 'pcs', packQty: 50, packPrice: 15000, packLabel: 'Isi 50 pcs', color: '#cfcfcf' },
  { id: 'flour', name: 'Tepung', unit: 'g', packQty: 1000, packPrice: 15000, packLabel: 'Pak 1 kg', color: '#efe4cc' },
  { id: 'butter', name: 'Mentega', unit: 'g', packQty: 500, packPrice: 45000, packLabel: 'Blok 500 g', color: '#f0d77a' },
  { id: 'egg', name: 'Telur', unit: 'pcs', packQty: 30, packPrice: 60000, packLabel: 'Rak 30 butir', color: '#e9c98f' },
  { id: 'filling', name: 'Isian (keju/daging)', unit: 'g', packQty: 500, packPrice: 55000, packLabel: 'Pak 500 g', color: '#c97a5a' },
  { id: 'box', name: 'Kotak kemasan', unit: 'pcs', packQty: 50, packPrice: 15000, packLabel: 'Isi 50 pcs', color: '#b98b5e' },
]

export const STARTING_STOCK: Inventory = {
  coffee: 300, milk: 2000, sugar: 500, ice: 1000, chocolate: 100, syrup: 150, cup: 40, lid: 40,
  flour: 500, butter: 150, egg: 10, filling: 100, box: 20,
}

export const getIngredient = (id: IngredientId): Ingredient => INGREDIENTS.find((i) => i.id === id)!
export const unitCost = (id: IngredientId): number => {
  const i = getIngredient(id)
  return i.packPrice / i.packQty
}
