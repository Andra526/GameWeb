import type { RecipeId, UpgradeState } from '../../store/types'

export interface RoomSize { halfW: number; zMax: number }
export const ROOMS: RoomSize[] = [
  { halfW: 6, zMax: 4.5 },
  { halfW: 7, zMax: 6.5 },
  { halfW: 8, zMax: 8.5 },
]
export const TABLE_CAP = [4, 6, 8]
export const MACHINE_NAMES = ['Mesin rumahan', 'Mesin semi-otomatis', 'Mesin profesional', 'Mesin super otomatis']
export const MACHINE_SPEED = [1, 1.3, 1.7, 2.2]
export const MACHINE_SLOTS = [1, 2, 3, 4]
const MACHINE_PRICE = [450000, 950000, 1800000]
const MACHINE_REQ = [2, 4, 6]
const SPEED_PRICE = [200000, 450000, 800000]
const SPEED_REQ = [2, 3, 5]
const ROOM_PRICE = [600000, 1500000]
const ROOM_REQ = [3, 6]
const CAP_PRICE = [120000, 220000, 350000, 500000]
const CAP_REQ = [1, 2, 3, 5]
const REP_PRICE = [150000, 300000, 450000, 600000, 750000]
const REP_REQ = [1, 2, 3, 4, 5]
const KITCHEN_NAMES = ['Etalase dan oven roti', 'Oven kedua', 'Oven ketiga']
const KITCHEN_PRICE = [400000, 600000, 900000]
const KITCHEN_REQ = [2, 4, 6]
const DRIVE_PRICE = 1_200_000
const DRIVE_REQ = 4

const NEW_MENU: { id: RecipeId; name: string; price: number; req: number; food: boolean }[] = [
  { id: 'cappuccino', name: 'Menu Cappuccino', price: 150000, req: 2, food: false },
  { id: 'iced', name: 'Menu Iced Coffee', price: 200000, req: 2, food: false },
  { id: 'mocha', name: 'Menu Mocha', price: 300000, req: 3, food: false },
  { id: 'caramel', name: 'Menu Caramel Latte', price: 350000, req: 4, food: false },
  { id: 'donut', name: 'Menu Donat', price: 100000, req: 2, food: true },
  { id: 'bread', name: 'Menu Roti', price: 150000, req: 3, food: true },
  { id: 'croissant', name: 'Menu Croissant', price: 250000, req: 4, food: true },
  { id: 'sandwich', name: 'Menu Sandwich', price: 300000, req: 5, food: true },
]

export const INITIAL_UPGRADES: UpgradeState = {
  machine: 0, speed: 0, tables: 2, room: 0, capacity: 0, reputation: 0,
  decor: [], recipes: ['espresso', 'americano', 'latte'], kitchen: 0, drive: 0,
}

export interface Effects {
  brewSpeed: number
  foodSpeed: number
  machineSlots: number
  kitchenSlots: number
  hasDrive: boolean
  driveQueueMax: number
  maxCustomers: number
  queueMax: number
  patienceMult: number
  spawnMult: number
  room: RoomSize
  tableCap: number
}

export function getEffects(u: UpgradeState): Effects {
  const d = Math.min(u.decor.length, 6)
  const train = 1 + 0.15 * u.speed
  return {
    brewSpeed: MACHINE_SPEED[u.machine] * train,
    foodSpeed: train,
    machineSlots: MACHINE_SLOTS[u.machine],
    kitchenSlots: u.kitchen,
    hasDrive: u.drive > 0,
    driveQueueMax: 4,
    maxCustomers: 5 + 2 * u.capacity,
    queueMax: 4 + Math.min(u.capacity, 2),
    patienceMult: 1 + 0.06 * u.reputation + 0.04 * d,
    spawnMult: 1 + 0.1 * u.reputation + 0.05 * d,
    room: ROOMS[u.room],
    tableCap: TABLE_CAP[u.room],
  }
}

export interface UpgradeOffer {
  key: string
  group: string
  name: string
  desc: string
  price: number
  reqLevel: number
  maxed: boolean
  blocked?: string
}

export function getOffers(u: UpgradeState): UpgradeOffer[] {
  const o: UpgradeOffer[] = []
  if (u.machine < 3) {
    const n = u.machine + 1
    o.push({ key: 'machine', group: 'Peralatan', name: MACHINE_NAMES[n], price: MACHINE_PRICE[u.machine], reqLevel: MACHINE_REQ[u.machine], maxed: false,
      desc: `Menyeduh ${Math.round((MACHINE_SPEED[n] / MACHINE_SPEED[u.machine] - 1) * 100)}% lebih cepat dan ${MACHINE_SLOTS[n]} minuman bisa dibuat bersamaan.` })
  } else {
    o.push({ key: 'machine', group: 'Peralatan', name: MACHINE_NAMES[3], desc: 'Mesin terbaik sudah terpasang.', price: 0, reqLevel: 1, maxed: true })
  }
  if (u.speed < 3) {
    o.push({ key: 'speed', group: 'Peralatan', name: `Pelatihan barista ${u.speed + 1}`, price: SPEED_PRICE[u.speed], reqLevel: SPEED_REQ[u.speed], maxed: false,
      desc: 'Kecepatan membuat minuman dan makanan +15%.' })
  } else {
    o.push({ key: 'speed', group: 'Peralatan', name: 'Pelatihan barista', desc: 'Semua pelatihan selesai.', price: 0, reqLevel: 1, maxed: true })
  }
  if (u.room < 2) {
    o.push({ key: 'room', group: 'Ruangan', name: `Perbesar kedai (ukuran ${u.room + 2})`, price: ROOM_PRICE[u.room], reqLevel: ROOM_REQ[u.room], maxed: false,
      desc: 'Ruangan lebih luas, slot meja dan batas karyawan bertambah.' })
  } else {
    o.push({ key: 'room', group: 'Ruangan', name: 'Perbesar kedai', desc: 'Ukuran kedai sudah maksimal.', price: 0, reqLevel: 1, maxed: true })
  }
  if (u.capacity < 4) {
    o.push({ key: 'capacity', group: 'Pelanggan', name: `Kapasitas pelanggan ${u.capacity + 1}`, price: CAP_PRICE[u.capacity], reqLevel: CAP_REQ[u.capacity], maxed: false,
      desc: 'Pelanggan yang bisa dilayani bersamaan +2.' })
  } else {
    o.push({ key: 'capacity', group: 'Pelanggan', name: 'Kapasitas pelanggan', desc: 'Kapasitas sudah maksimal.', price: 0, reqLevel: 1, maxed: true })
  }
  if (u.reputation < 5) {
    o.push({ key: 'reputation', group: 'Pelanggan', name: `Promosi media sosial ${u.reputation + 1}`, price: REP_PRICE[u.reputation], reqLevel: REP_REQ[u.reputation], maxed: false,
      desc: 'Pelanggan datang lebih sering (+10%) dan lebih sabar (+6%).' })
  } else {
    o.push({ key: 'reputation', group: 'Pelanggan', name: 'Promosi media sosial', desc: 'Reputasi sudah maksimal.', price: 0, reqLevel: 1, maxed: true })
  }
  if (u.kitchen < 3) {
    o.push({ key: 'kitchen', group: 'Dapur dan drive-thru', name: KITCHEN_NAMES[u.kitchen], price: KITCHEN_PRICE[u.kitchen], reqLevel: KITCHEN_REQ[u.kitchen], maxed: false,
      desc: u.kitchen === 0
        ? 'Buka dapur roti: stasiun dapur dan menu makanan. Rekrut koki roti untuk mengurus pesanan makanan.'
        : 'Satu oven lagi: pesanan makanan bisa dibuat bersamaan.' })
  } else {
    o.push({ key: 'kitchen', group: 'Dapur dan drive-thru', name: 'Dapur', desc: 'Dapur sudah lengkap (3 oven).', price: 0, reqLevel: 1, maxed: true })
  }
  o.push({ key: 'drive', group: 'Dapur dan drive-thru', name: 'Drive-thru', price: DRIVE_PRICE, reqLevel: DRIVE_REQ, maxed: u.drive > 0,
    desc: 'Jendela layanan di sisi kiri kedai. Pelanggan bermobil dilayani tanpa masuk. Rekrut petugas drive-thru.' })
  for (const m of NEW_MENU) {
    o.push({ key: `recipe:${m.id}`, group: m.food ? 'Menu makanan' : 'Menu minuman', name: m.name, price: m.price, reqLevel: m.req, maxed: u.recipes.includes(m.id),
      desc: m.food ? 'Buka resep makanan baru (dibuat di dapur).' : 'Buka resep baru dengan harga jual lebih tinggi.',
      blocked: m.food && u.kitchen < 1 ? 'Pasang etalase dan oven dulu.' : undefined })
  }
  return o
}

export function applyUpgrade(u: UpgradeState, key: string): UpgradeState {
  if (key === 'machine') return { ...u, machine: u.machine + 1 }
  if (key === 'speed') return { ...u, speed: u.speed + 1 }
  if (key === 'room') return { ...u, room: u.room + 1 }
  if (key === 'capacity') return { ...u, capacity: u.capacity + 1 }
  if (key === 'reputation') return { ...u, reputation: u.reputation + 1 }
  if (key === 'kitchen') return { ...u, kitchen: u.kitchen + 1 }
  if (key === 'drive') return { ...u, drive: 1 }
  if (key.startsWith('recipe:')) return { ...u, recipes: [...u.recipes, key.slice(7) as RecipeId] }
  return u
}

export function unlockText(level: number): string {
  const names: string[] = []
  MACHINE_REQ.forEach((r, i) => { if (r === level) names.push(MACHINE_NAMES[i + 1]) })
  SPEED_REQ.forEach((r, i) => { if (r === level) names.push(`Pelatihan barista ${i + 1}`) })
  ROOM_REQ.forEach((r, i) => { if (r === level) names.push(`Perbesar kedai ${i + 2}`) })
  CAP_REQ.forEach((r, i) => { if (r === level) names.push(`Kapasitas ${i + 1}`) })
  REP_REQ.forEach((r, i) => { if (r === level) names.push(`Promosi ${i + 1}`) })
  KITCHEN_REQ.forEach((r, i) => { if (r === level) names.push(KITCHEN_NAMES[i]) })
  if (DRIVE_REQ === level) names.push('Drive-thru')
  NEW_MENU.forEach((m) => { if (m.req === level) names.push(m.name) })
  return names.length ? `Terbuka: ${names.join(', ')}.` : ''
}
