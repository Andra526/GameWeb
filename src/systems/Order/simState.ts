import { useGameStore } from '../../store/gameStore'
import type { Brewing, Customer } from '../../store/types'

/** State simulasi yang berubah tiap frame (di luar React supaya tidak boros render). */
export const sim = {
  nextId: 1,
  spawnTimer: 1.5,
  driveTimer: 4,
  accum: 0,
  autosave: 0,
  aidTimer: 0,
  clock: 0,
  cleanCooldown: 0,
  list: [] as Customer[],
  queue: [] as number[],
  driveQueue: [] as number[],
  seatOwner: new Map<number, number>(),
  pickupOwner: new Map<number, number>(),
  bayOwner: new Map<number, number>(),
  byId: new Map<number, Customer>(),
  brews: [] as Brewing[],
  staffTimers: new Map<number, number>(),
  weatherTimer: 90,
  activeAcc: 0,
}

/** Progres seduh/panggang untuk animasi mesin kopi dan oven 3D. */
export const live = { brewProgress: 0, brewing: false, kitchenProgress: 0, kitchenBusy: false }

/** Tambahkan detik aktif ke lokasi yang sedang dikunjungi (dipakai untuk menghitung hasil lokasi lain saat hari berganti). */
export function flushActive(): void {
  if (sim.activeAcc <= 0) return
  const add = sim.activeAcc
  sim.activeAcc = 0
  useGameStore.setState((s) => ({ sites: s.sites.map((x) => (x.id === s.activeSiteId ? { ...x, activeSeconds: x.activeSeconds + add } : x)) }))
}

export function commit(): void {
  useGameStore.setState({ customers: sim.list.slice(), brews: sim.brews.map((b) => ({ ...b })) })
}

export function resetSim(clock: number): void {
  sim.nextId = 1
  sim.spawnTimer = 1.5
  sim.driveTimer = 4
  sim.accum = 0
  sim.autosave = 0
  sim.aidTimer = 0
  sim.clock = clock
  sim.cleanCooldown = 0
  sim.list = []
  sim.queue = []
  sim.driveQueue = []
  sim.seatOwner.clear()
  sim.pickupOwner.clear()
  sim.bayOwner.clear()
  sim.byId.clear()
  sim.staffTimers.clear()
  sim.weatherTimer = 90
  sim.activeAcc = 0
  sim.brews = []
  live.brewProgress = 0
  live.brewing = false
  live.kitchenProgress = 0
  live.kitchenBusy = false
  commit()
}

export function releaseCustomer(c: Customer): void {
  for (const [k, v] of Array.from(sim.seatOwner)) if (v === c.id) sim.seatOwner.delete(k)
  for (const [k, v] of Array.from(sim.pickupOwner)) if (v === c.id) sim.pickupOwner.delete(k)
  for (const [k, v] of Array.from(sim.bayOwner)) if (v === c.id) sim.bayOwner.delete(k)
  const qi = sim.queue.indexOf(c.id)
  if (qi >= 0) sim.queue.splice(qi, 1)
  const di = sim.driveQueue.indexOf(c.id)
  if (di >= 0) sim.driveQueue.splice(di, 1)
}

/** Pelanggan pulang. Pejalan kaki keluar lewat pintu, mobil melaju lurus di jalur drive-thru. */
export function sendOut(c: Customer, zMax: number): void {
  releaseCustomer(c)
  c.phase = 'leaving'
  c.sitting = false
  if (c.drive) {
    c.path = [{ x: c.x, z: -14 }]
    return
  }
  c.path = [
    { x: 0, z: zMax - 0.3 },
    { x: 0, z: zMax + 0.6 },
    { x: c.id % 2 ? 5 : -5, z: zMax + 8 },
  ]
}
