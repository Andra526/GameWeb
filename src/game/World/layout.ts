import type {
  DecorType, PlacedDecor, PlacedTable, Pt, ShopLayout, StationId, TableKind,
} from '../../store/types'
import { ROOMS } from '../../systems/Economy/upgrades'

export interface Box { x: number; z: number; hw: number; hd: number }
export interface Seat extends Pt { id: number; rot: number; table: number }
export interface Station { id: StationId; x: number; z: number; r: number; mx: number; mz: number }
export type Item = { kind: 'table'; t: PlacedTable } | { kind: 'decor'; d: PlacedDecor }

export const ZMIN = -4.5
export const COUNTER: Box = { x: 0, z: -1.2, hw: 1.8, hd: 0.45 }
export const MACHINE_POS: Pt = { x: -3.6, z: -4.0 }
export const SHELF_POS: Pt = { x: 3.4, z: -4.1 }
export const KITCHEN_POS: Box = { x: -0.9, z: -4.05, hw: 0.95, hd: 0.45 }

// ---------- drive-thru ----------
export const driveLaneX = (room: number): number => -ROOMS[room].halfW - 2
export const driveSlot = (i: number, laneX: number): Pt => ({ x: laneX, z: -2.2 + i * 2.6 })
export const DRIVE_BAYS_Z = [-4.4, -6.6]
export const driveBay = (i: number, laneX: number): Pt => ({ x: laneX, z: DRIVE_BAYS_Z[i] })
export const driveWindowPos = (room: number): Pt => ({ x: -ROOMS[room].halfW + 1.0, z: -2.2 })

/** Posisi berdiri karyawan (OB berkeliling sendiri). */
export function staffSpot(role: string, i: number, room: number): { x: number; z: number; rot: number } {
  switch (role) {
    case 'cashier': return { x: 1.4 + 0.9 * i, z: -2.3, rot: 0 }
    case 'barista': return { x: -4.4 + 0.9 * i, z: -3.0, rot: Math.PI }
    case 'baker': return { x: -1.0 + 0.75 * i, z: -3.0, rot: Math.PI }
    case 'stocker': return { x: 3.0 + 0.7 * i, z: -3.0, rot: Math.PI }
    case 'driver': return { x: -ROOMS[room].halfW + 1.0, z: -1.3 + 0.9 * i, rot: -Math.PI / 2 }
    default: return { x: -2 + i, z: 1.5, rot: 0 }
  }
}
export const supplierPos = (room: number): Pt => ({ x: ROOMS[room].halfW - 0.6, z: -2.4 })
export const queueSlot = (i: number): Pt => ({ x: 0, z: -0.2 + i * 0.85 })

export const PICKUP_SPOTS: Pt[] = [
  { x: -2.6, z: -0.2 }, { x: 2.6, z: -0.2 }, { x: -3.5, z: -0.2 },
  { x: 3.5, z: -0.2 }, { x: -1.6, z: 0.9 }, { x: 1.6, z: 0.9 },
]

export const TABLE_INFO: Record<TableKind, { name: string; hw: number; hd: number; seats: number; price: number; desc: string }> = {
  round: { name: 'Meja bulat', hw: 0.62, hd: 0.62, seats: 2, price: 0, desc: '2 kursi, hemat ruang.' },
  square: { name: 'Meja kotak', hw: 0.7, hd: 0.7, seats: 2, price: 30000, desc: '2 kursi, tampilan rapi.' },
  long: { name: 'Meja panjang', hw: 1.0, hd: 0.5, seats: 4, price: 120000, desc: '4 kursi untuk rombongan.' },
}

export interface DecorInfo {
  name: string; desc: string; price: number; reqLevel: number
  wall: boolean; solid: boolean; flat: boolean; hw: number; hd: number
}
export const DECOR_INFO: Record<DecorType, DecorInfo> = {
  plant: { name: 'Tanaman hias', desc: 'Sudut kedai jadi lebih segar.', price: 120000, reqLevel: 1, wall: false, solid: true, flat: false, hw: 0.3, hd: 0.3 },
  bigplant: { name: 'Pohon dalam pot', desc: 'Tanaman besar penyegar ruangan.', price: 220000, reqLevel: 3, wall: false, solid: true, flat: false, hw: 0.45, hd: 0.45 },
  lamp: { name: 'Lampu lantai', desc: 'Menyala hangat saat malam.', price: 150000, reqLevel: 2, wall: false, solid: true, flat: false, hw: 0.25, hd: 0.25 },
  pendant: { name: 'Lampu gantung', desc: 'Menggantung dari langit-langit, menyala saat malam.', price: 250000, reqLevel: 3, wall: false, solid: false, flat: false, hw: 0.3, hd: 0.3 },
  rug: { name: 'Karpet', desc: 'Lantai lebih hangat dan nyaman.', price: 180000, reqLevel: 2, wall: false, solid: false, flat: true, hw: 1.2, hd: 0.8 },
  art: { name: 'Lukisan dinding', desc: 'Dipasang di dinding belakang.', price: 300000, reqLevel: 4, wall: true, solid: false, flat: false, hw: 0.5, hd: 0.05 },
}
export const DECOR_ORDER: DecorType[] = ['plant', 'bigplant', 'lamp', 'pendant', 'rug', 'art']

/** Tata letak awal (juga dipakai untuk mengonversi save lama). */
export function buildDefaultLayout(tableCount: number, oldDecor: string[], room: number): ShopLayout {
  const hw = ROOMS[room].halfW
  const rows = [1.2, 2.8, 4.4, 6.0]
  const tables: PlacedTable[] = []
  for (let i = 0; i < Math.min(tableCount, 8); i++) {
    tables.push({ id: i + 1, x: (i % 2 === 0 ? -1 : 1) * (hw - 1.8), z: rows[Math.floor(i / 2)], rot: 0, kind: 'round' })
  }
  const decor: PlacedDecor[] = []
  let id = 101
  if (oldDecor.includes('plant')) decor.push({ id: id++, type: 'plant', x: -hw + 0.6, z: -3.6, rot: 0 })
  if (oldDecor.includes('rug')) decor.push({ id: id++, type: 'rug', x: 0, z: 1.9, rot: Math.PI / 2 })
  if (oldDecor.includes('lamp') || oldDecor.includes('pendant')) decor.push({ id: id++, type: 'pendant', x: 0, z: -1.2, rot: 0 })
  if (oldDecor.includes('art')) decor.push({ id: id++, type: 'art', x: -2.6, z: ZMIN, rot: 0 })
  return { tables, decor, nextId: 200 }
}

// ---------- geometri meja / dekor ----------
const quarter = (r: number): boolean => Math.abs(Math.sin(r)) > 0.5

export function tableBox(t: PlacedTable): Box {
  const i = TABLE_INFO[t.kind]
  const q = quarter(t.rot)
  return { x: t.x, z: t.z, hw: q ? i.hd : i.hw, hd: q ? i.hw : i.hd }
}

export function getSeats(tables: PlacedTable[]): Seat[] {
  const out: Seat[] = []
  for (const t of tables) {
    const c = Math.cos(t.rot)
    const s = Math.sin(t.rot)
    const local: number[][] = t.kind === 'long'
      ? [[-0.5, -0.85, 0], [0.5, -0.85, 0], [-0.5, 0.85, Math.PI], [0.5, 0.85, Math.PI]]
      : [[-0.95, 0, Math.PI / 2], [0.95, 0, -Math.PI / 2]]
    local.forEach(([lx, lz, ry], k) => {
      out.push({ id: t.id * 4 + k, x: t.x + lx * c + lz * s, z: t.z - lx * s + lz * c, rot: ry + t.rot, table: t.id })
    })
  }
  return out
}

const seatBoxes = (t: PlacedTable): Box[] => getSeats([t]).map((s) => ({ x: s.x, z: s.z, hw: 0.28, hd: 0.28 }))

export function decorBox(d: PlacedDecor): Box {
  const i = DECOR_INFO[d.type]
  const q = quarter(d.rot)
  return { x: d.x, z: d.z, hw: q ? i.hd : i.hw, hd: q ? i.hw : i.hd }
}

export function footprint(item: Item): Box[] {
  return item.kind === 'table' ? [tableBox(item.t), ...seatBoxes(item.t)] : [decorBox(item.d)]
}

export function findItem(layout: ShopLayout, sel: { kind: 'table' | 'decor'; id: number }): Item | null {
  if (sel.kind === 'table') {
    const t = layout.tables.find((x) => x.id === sel.id)
    return t ? { kind: 'table', t } : null
  }
  const d = layout.decor.find((x) => x.id === sel.id)
  return d ? { kind: 'decor', d } : null
}

export function withPos(item: Item, x: number, z: number): Item {
  if (item.kind === 'table') return { kind: 'table', t: { ...item.t, x, z } }
  return { kind: 'decor', d: { ...item.d, x, z: DECOR_INFO[item.d.type].wall ? ZMIN : z } }
}

export const snap = (v: number): number => Math.round(v / 0.5) * 0.5

const overlap = (a: Box, b: Box): boolean => Math.abs(a.x - b.x) < a.hw + b.hw && Math.abs(a.z - b.z) < a.hd + b.hd

function fixedBlockers(room: number): Box[] {
  const sp = supplierPos(room)
  const zMax = ROOMS[room].zMax
  return [
    COUNTER,
    { x: MACHINE_POS.x, z: MACHINE_POS.z, hw: 1.3, hd: 0.5 },
    { x: SHELF_POS.x, z: SHELF_POS.z, hw: 1.6, hd: 0.4 },
    { x: sp.x, z: sp.z, hw: 0.55, hd: 1.0 },
    { x: KITCHEN_POS.x, z: KITCHEN_POS.z, hw: KITCHEN_POS.hw, hd: KITCHEN_POS.hd },
    { x: 0, z: (zMax - 0.9) / 2, hw: 0.85, hd: (zMax + 0.9) / 2 }, // lorong antrean
    ...PICKUP_SPOTS.map((p) => ({ x: p.x, z: p.z, hw: 0.7, hd: 0.7 })),
    { x: 2.8, z: -2.3, hw: 2.0, hd: 0.6 },
    { x: -2.8, z: -3.0, hw: 2.0, hd: 0.6 },
    { x: -0.3, z: -3.0, hw: 1.2, hd: 0.6 },
    { x: 3.7, z: -3.0, hw: 1.0, hd: 0.6 },
    { x: -ROOMS[room].halfW + 1.0, z: -0.4, hw: 0.9, hd: 2.0 },
  ]
}

/** Apakah item boleh diletakkan di posisinya sekarang? (id yang sama di layout diabaikan) */
export function canPlace(room: number, layout: ShopLayout, item: Item): boolean {
  const r = ROOMS[room]
  if (item.kind === 'decor' && DECOR_INFO[item.d.type].wall) {
    const d = item.d
    if (Math.abs(d.x) > r.halfW - 1.2 || Math.abs(d.x) < 2.0) return false
    return !layout.decor.some((o) => o.id !== d.id && DECOR_INFO[o.type].wall && Math.abs(o.x - d.x) < 1.2)
  }
  const info = item.kind === 'decor' ? DECOR_INFO[item.d.type] : null
  const flat = !!info?.flat
  const hanging = !!info && !info.solid && !info.flat
  for (const b of footprint(item)) {
    if (b.x - b.hw < -r.halfW + 0.3 || b.x + b.hw > r.halfW - 0.3 || b.z + b.hd > r.zMax - 0.9) return false
    const top = b.z - b.hd
    if (item.kind === 'table') {
      if (top < 0.1) return false
    } else if (hanging) {
      if (top < -4.2) return false
    } else if (flat) {
      if (top < -0.5) return false
    } else {
      const edge = Math.abs(b.x) >= r.halfW - 1.4 && top >= -4.2
      if (top < 0.1 && !edge) return false
    }
  }
  if (flat || hanging) return true
  const fp = footprint(item)
  const blockers = fixedBlockers(room)
  for (const b of fp) for (const k of blockers) if (overlap(b, k)) return false
  const others: Box[] = []
  for (const t of layout.tables) {
    if (item.kind === 'table' && item.t.id === t.id) continue
    others.push(tableBox(t), ...seatBoxes(t))
  }
  for (const d of layout.decor) {
    if (item.kind === 'decor' && item.d.id === d.id) continue
    if (DECOR_INFO[d.type].solid) others.push(decorBox(d))
  }
  for (const b of fp) for (const o of others) if (overlap(b, o)) return false
  return true
}

/** Cari tempat kosong untuk item baru (prioritas jauh dari lorong antrean). */
export function findFreeSpot(room: number, layout: ShopLayout, item: Item): Pt | null {
  const r = ROOMS[room]
  const cands: Pt[] = []
  for (let x = -r.halfW; x <= r.halfW; x += 0.5) for (let z = -4.0; z <= r.zMax; z += 0.5) cands.push({ x, z })
  cands.sort((a, b) => Math.abs(b.x) - Math.abs(a.x) || a.z - b.z)
  for (const c of cands) {
    if (canPlace(room, layout, withPos(item, c.x, c.z))) return c
  }
  return null
}

// ---------- stasiun, rintangan pemain ----------
export function getStations(room: number, kitchen: boolean, drive: boolean): Station[] {
  const sp = supplierPos(room)
  const zMax = ROOMS[room].zMax
  const list: Station[] = [
    { id: 'cashier', x: 0, z: -1.2, r: 2.2, mx: 0, mz: -2.3 },
    { id: 'machine', x: -3.6, z: -3.6, r: 2.0, mx: -3.6, mz: -2.9 },
    { id: 'shelf', x: 3.4, z: -3.6, r: 2.0, mx: 3.4, mz: -2.9 },
    { id: 'supplier', x: sp.x - 0.5, z: sp.z, r: 2.0, mx: sp.x - 1.3, mz: sp.z },
    { id: 'door', x: 2.0, z: zMax - 0.9, r: 1.7, mx: 2.0, mz: zMax - 0.9 },
  ]
  if (kitchen) list.push({ id: 'kitchen', x: KITCHEN_POS.x, z: -3.4, r: 1.5, mx: KITCHEN_POS.x, mz: -3.0 })
  if (drive) {
    const w = driveWindowPos(room)
    list.push({ id: 'drive', x: w.x, z: w.z, r: 1.7, mx: w.x, mz: w.z })
  }
  return list
}

let obsLayout: ShopLayout | null = null
let obsRoom = -1
let obsList: Box[] = []
export function getObstacles(room: number, layout: ShopLayout): Box[] {
  if (obsLayout === layout && obsRoom === room) return obsList
  const sp = supplierPos(room)
  const list: Box[] = [
    COUNTER,
    { x: MACHINE_POS.x, z: MACHINE_POS.z, hw: 1.3, hd: 0.5 },
    { x: SHELF_POS.x, z: SHELF_POS.z, hw: 1.6, hd: 0.4 },
    { x: sp.x, z: sp.z, hw: 0.55, hd: 1.0 },
    { x: KITCHEN_POS.x, z: KITCHEN_POS.z, hw: KITCHEN_POS.hw, hd: KITCHEN_POS.hd },
  ]
  layout.tables.forEach((t) => list.push(tableBox(t)))
  layout.decor.forEach((d) => { if (DECOR_INFO[d.type].solid) list.push(decorBox(d)) })
  obsLayout = layout
  obsRoom = room
  obsList = list
  return list
}

export function getBounds(room: number) {
  const r = ROOMS[room]
  return { minX: -r.halfW + 0.35, maxX: r.halfW - 0.35, minZ: ZMIN + 0.35, maxZ: r.zMax - 0.35 }
}

const R = 0.35
function hits(x: number, z: number, boxes: Box[]): boolean {
  for (const b of boxes) {
    const cx = Math.max(b.x - b.hw, Math.min(x, b.x + b.hw))
    const cz = Math.max(b.z - b.hd, Math.min(z, b.z + b.hd))
    if ((x - cx) ** 2 + (z - cz) ** 2 < R * R) return true
  }
  return false
}

export function moveWithCollision(
  x: number, z: number, nx: number, nz: number, boxes: Box[],
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
): Pt {
  const cx = Math.min(bounds.maxX, Math.max(bounds.minX, nx))
  const cz = Math.min(bounds.maxZ, Math.max(bounds.minZ, nz))
  if (hits(x, z, boxes)) return { x: cx, z: cz } // sudah terjepit (mis. perabot baru): boleh keluar bebas
  let px = cx
  if (hits(px, z, boxes)) px = x
  let pz = cz
  if (hits(px, pz, boxes)) pz = z
  return { x: px, z: pz }
}
