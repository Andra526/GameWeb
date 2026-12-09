import { useGameStore } from '../../store/gameStore'
import type { DecorType, EditSel, ShopLayout, TableKind } from '../../store/types'
import {
  DECOR_INFO, TABLE_INFO, canPlace, findFreeSpot, findItem, withPos, type Item,
} from '../../game/World/layout'
import { TABLE_CAP } from '../Economy/upgrades'
import { addTransaction, checkAchievements, spendMoney } from '../Economy/economy'
import { FLOORS, FLOOR_COST, TABLE_COLORS, TABLE_COLOR_COST, WALLS, WALL_COST } from './palettes'
import { sfx } from '../Audio/audio'

export const tablePrice = (count: number): number => 150000 + Math.max(0, count - 2) * 60000

function commitLayout(l: ShopLayout): void {
  useGameStore.setState((s) => ({
    layout: l,
    upgrades: { ...s.upgrades, tables: l.tables.length, decor: l.decor.map((d) => d.type) },
  }))
}

function replaceItem(layout: ShopLayout, item: Item): ShopLayout {
  return item.kind === 'table'
    ? { ...layout, tables: layout.tables.map((t) => (t.id === item.t.id ? item.t : t)) }
    : { ...layout, decor: layout.decor.map((d) => (d.id === item.d.id ? item.d : d)) }
}

export const selectItem = (sel: EditSel | null): void => useGameStore.setState({ editSel: sel, editMoving: false })

export function buyTable(kind: TableKind): boolean {
  const st = useGameStore.getState()
  const count = st.layout.tables.length
  if (count >= TABLE_CAP[st.upgrades.room]) {
    st.toast('Kedai sudah penuh. Perbesar kedai di menu Upgrade untuk menambah meja.', 'warn')
    return false
  }
  const proto: Item = { kind: 'table', t: { id: -1, x: 0, z: 0, rot: 0, kind } }
  const spot = findFreeSpot(st.upgrades.room, st.layout, proto)
  if (!spot) {
    st.toast('Tidak ada ruang kosong. Pindahkan perabot atau perbesar kedai.', 'warn')
    return false
  }
  if (!spendMoney(tablePrice(count) + TABLE_INFO[kind].price, 'upgrade', `Beli ${TABLE_INFO[kind].name}`)) return false
  const id = st.layout.nextId
  commitLayout({ ...st.layout, tables: [...st.layout.tables, { id, x: spot.x, z: spot.z, rot: 0, kind }], nextId: id + 1 })
  useGameStore.setState({ editSel: { kind: 'table', id }, editMoving: false })
  st.toast(`${TABLE_INFO[kind].name} dipasang. Buka tab Tata letak untuk memindahkannya.`, 'success')
  sfx('coin')
  return true
}

export function buyDecor(type: DecorType): boolean {
  const st = useGameStore.getState()
  const info = DECOR_INFO[type]
  if (st.level < info.reqLevel) {
    st.toast(`Butuh level kedai ${info.reqLevel}`, 'warn')
    return false
  }
  const proto: Item = { kind: 'decor', d: { id: -1, type, x: 0, z: 0, rot: 0 } }
  const spot = findFreeSpot(st.upgrades.room, st.layout, proto)
  if (!spot) {
    st.toast('Tidak ada ruang kosong untuk dekorasi ini.', 'warn')
    return false
  }
  if (!spendMoney(info.price, 'upgrade', `Beli ${info.name}`)) return false
  const id = st.layout.nextId
  const z = info.wall ? -4.5 : spot.z
  commitLayout({ ...st.layout, decor: [...st.layout.decor, { id, type, x: spot.x, z, rot: 0 }], nextId: id + 1 })
  useGameStore.setState({ editSel: { kind: 'decor', id }, editMoving: false })
  st.toast(`${info.name} dipasang. Pindahkan lewat tab Tata letak.`, 'success')
  sfx('coin')
  checkAchievements()
  return true
}

export function moveSelected(x: number, z: number): boolean {
  const st = useGameStore.getState()
  if (!st.editSel) return false
  const item = findItem(st.layout, st.editSel)
  if (!item) return false
  const next = withPos(item, x, z)
  if (!canPlace(st.upgrades.room, st.layout, next)) {
    st.toast('Posisi tidak valid: bertabrakan atau menutupi lorong antrean.', 'warn')
    sfx('warn')
    return false
  }
  commitLayout(replaceItem(st.layout, next))
  useGameStore.setState({ editMoving: false })
  sfx('click')
  return true
}

export function rotateSelected(): boolean {
  const st = useGameStore.getState()
  if (!st.editSel) return false
  const item = findItem(st.layout, st.editSel)
  if (!item) return false
  if (item.kind === 'decor' && DECOR_INFO[item.d.type].wall) return false
  const rot = ((item.kind === 'table' ? item.t.rot : item.d.rot) + Math.PI / 2) % (Math.PI * 2)
  const next: Item = item.kind === 'table' ? { kind: 'table', t: { ...item.t, rot } } : { kind: 'decor', d: { ...item.d, rot } }
  if (!canPlace(st.upgrades.room, st.layout, next)) {
    st.toast('Tidak muat diputar di sini. Pindahkan dulu.', 'warn')
    return false
  }
  commitLayout(replaceItem(st.layout, next))
  sfx('click')
  return true
}

export function changeTableKind(kind: TableKind): boolean {
  const st = useGameStore.getState()
  const item = st.editSel ? findItem(st.layout, st.editSel) : null
  if (!item || item.kind !== 'table' || item.t.kind === kind) return false
  const next: Item = { kind: 'table', t: { ...item.t, kind } }
  if (!canPlace(st.upgrades.room, st.layout, next)) {
    st.toast('Jenis meja ini tidak muat di posisi sekarang. Pindahkan dulu.', 'warn')
    return false
  }
  const diff = TABLE_INFO[kind].price - TABLE_INFO[item.t.kind].price
  if (diff > 0 && !spendMoney(diff, 'upgrade', `Ganti jenis meja: ${TABLE_INFO[kind].name}`)) return false
  commitLayout(replaceItem(st.layout, next))
  sfx('coin')
  return true
}

export function sellSelected(): boolean {
  const st = useGameStore.getState()
  if (!st.editSel) return false
  const item = findItem(st.layout, st.editSel)
  if (!item) return false
  let refund: number
  let layout: ShopLayout
  if (item.kind === 'table') {
    if (st.layout.tables.length <= 1) {
      st.toast('Meja terakhir tidak bisa dijual.', 'warn')
      return false
    }
    refund = Math.round((tablePrice(st.layout.tables.length - 1) + TABLE_INFO[item.t.kind].price) * 0.5)
    layout = { ...st.layout, tables: st.layout.tables.filter((t) => t.id !== item.t.id) }
  } else {
    refund = Math.round(DECOR_INFO[item.d.type].price * 0.5)
    layout = { ...st.layout, decor: st.layout.decor.filter((d) => d.id !== item.d.id) }
  }
  commitLayout(layout)
  useGameStore.setState((s) => ({ money: s.money + refund, editSel: null, editMoving: false }))
  addTransaction({ type: 'aid', label: 'Jual perabot (50%)', amount: refund })
  st.toast(`Perabot dijual Rp${refund.toLocaleString('id-ID')}`, 'info')
  return true
}

export function setWall(id: string): boolean {
  const st = useGameStore.getState()
  if (st.style.wall === id || !WALLS.some((w) => w.id === id)) return false
  if (!spendMoney(WALL_COST, 'upgrade', 'Ganti warna dinding')) return false
  useGameStore.setState((s) => ({ style: { ...s.style, wall: id } }))
  sfx('coin')
  return true
}
export function setFloor(id: string): boolean {
  const st = useGameStore.getState()
  if (st.style.floor === id || !FLOORS.some((f) => f.id === id)) return false
  if (!spendMoney(FLOOR_COST, 'upgrade', 'Ganti lantai')) return false
  useGameStore.setState((s) => ({ style: { ...s.style, floor: id } }))
  sfx('coin')
  return true
}
export function setTableColor(id: string): boolean {
  const st = useGameStore.getState()
  if (st.style.tableColor === id || !TABLE_COLORS.some((c) => c.id === id)) return false
  if (!spendMoney(TABLE_COLOR_COST, 'upgrade', 'Ganti warna meja')) return false
  useGameStore.setState((s) => ({ style: { ...s.style, tableColor: id } }))
  sfx('coin')
  return true
}
