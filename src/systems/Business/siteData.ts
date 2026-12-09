import type { Branch, Look, RecipeId, Site, SiteData, Staff } from '../../store/types'
import { STARTING_STOCK } from '../Inventory/ingredients'
import { INITIAL_UPGRADES } from '../Economy/upgrades'
import { buildDefaultLayout } from '../../game/World/layout'
import { getLocation } from './locations'

/** Data awal sebuah cabang baru: kedai kecil seperti kedai pertama, menu mengikuti merek. */
export function freshSiteData(recipes: RecipeId[], locationId: string): SiteData {
  const loc = getLocation(locationId)
  return {
    inventory: { ...STARTING_STOCK },
    upgrades: { ...INITIAL_UPGRADES, decor: [], recipes: [...recipes] },
    layout: buildDefaultLayout(2, [], 0),
    style: { wall: loc.wall, floor: loc.floor, tableColor: 'kayu' },
    staff: [],
    cleanliness: 100,
    shopOpen: true,
    ratings: [],
  }
}

/** Konversi cabang versi lama (hanya panel) menjadi lokasi yang bisa dikunjungi. */
export function migrateBranch(b: Branch, recipes: RecipeId[]): Site {
  const data = freshSiteData(recipes, b.locationId)
  const look: Look = { skin: '#f2c9a0', hair: '#3b2a20', shirt: '#f5ecd9', pants: '#3b2a20', hairStyle: 0, accessory: 0 }
  const staff: Staff[] = []
  for (let i = 0; i < b.staff; i++) {
    staff.push({ id: 9000 + b.id * 10 + i, role: i % 2 === 0 ? 'cashier' : 'barista', name: `Staf ${i + 1}`, level: 1, skill: 2, energy: 100, look, hiredDay: b.since })
  }
  return {
    id: b.id + 1, locationId: b.locationId, since: b.since, activeSeconds: 0,
    totalRevenue: b.totalRevenue, totalProfit: b.totalProfit, lastRevenue: b.lastRevenue, lastProfit: b.lastProfit,
    data: { ...data, staff, upgrades: { ...data.upgrades, machine: Math.max(0, b.level - 1) } },
  }
}
