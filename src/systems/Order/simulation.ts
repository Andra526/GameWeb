import { useGameStore } from '../../store/gameStore'
import type { Brewing, Customer, DailyReport, Look, ModalId, RecipeId, Weather } from '../../store/types'
import { DAY_SECONDS } from '../../config'
import { clamp, hourOf } from '../../utils/format'
import { driveLaneX, driveSlot, queueSlot } from '../../game/World/layout'
import { getEffects, type Effects } from '../Economy/upgrades'
import { addTransaction, addXp, checkAchievements, dailyTarget, getRating } from '../Economy/economy'
import { canMake } from '../Inventory/inventory'
import { getRecipe, RECIPES } from '../Recipe/recipes'
import { sfx } from '../Audio/audio'
import { payWages, refreshCandidates } from '../Staff/staff'
import { tickStaff } from '../Staff/staffAI'
import { settleSites } from '../Business/business'
import { getLocation } from '../Business/locations'
import { dayName, holidayName, isHoliday, recipeWeight, rollDailyWeather } from '../Environment/calendar'
import { commit, flushActive, live, sendOut, sim } from './simState'

/** Selama modal ini terbuka, waktu permainan berhenti. */
const PAUSING: (ModalId | null)[] = ['supplier', 'inventory', 'upgrade', 'report', 'pause', 'settings', 'daily', 'staff', 'business', 'custom']

const NAMES = ['Budi', 'Sari', 'Andi', 'Dewi', 'Rina', 'Agus', 'Maya', 'Joko', 'Putri', 'Eko', 'Lina', 'Bayu', 'Nina', 'Fajar', 'Tia', 'Rizky', 'Wulan', 'Hendra']
const SKIN = ['#f2c9a0', '#e0ac80', '#c68b5e', '#8d5a3b', '#f7d9bd']
const HAIR = ['#2b2b2b', '#3b2a20', '#6b4423', '#8a3b12', '#d9b36c', '#1a1a1a']
const SHIRT = ['#d98c5f', '#7aa6c2', '#c97b9a', '#e8c552', '#8e7bc9', '#5f9e8f', '#c2554d', '#4f6fa3']
const PANTS = ['#3b3f58', '#4a4a4a', '#7a6a52', '#2f4a3a', '#5b4636']

const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]

function randomLook(): Look {
  return {
    skin: pick(SKIN), hair: pick(HAIR), shirt: pick(SHIRT), pants: pick(PANTS),
    hairStyle: Math.floor(Math.random() * 3), accessory: Math.random() < 0.3 ? 1 + Math.floor(Math.random() * 2) : 0,
  }
}

function rushFactor(): number {
  const h = hourOf(sim.clock)
  return (h >= 7 && h < 9) || (h >= 12 && h < 14) || (h >= 17 && h < 19) ? 1.5 : 1
}

function activeLocation() {
  const st = useGameStore.getState()
  const site = st.sites.find((x) => x.id === st.activeSiteId)
  return getLocation(site ? site.locationId : 'pusat')
}

/** Pengali permintaan dari kedai sendiri: reputasi, dekor, jam sibuk, rating, kebersihan. */
function demandFactor(eff: Effects, ratings: number[], cleanliness: number): number {
  const r = getRating(ratings)
  const ratingFactor = r > 0 ? 0.75 + 0.1 * r : 1
  const cleanFactor = 0.75 + 0.25 * (cleanliness / 100)
  return eff.spawnMult * rushFactor() * ratingFactor * cleanFactor
}

function nextInterval(eff: Effects, ratings: number[], day: number, weather: Weather, clean: number): number {
  const loc = activeLocation()
  const place = loc.traffic * (isHoliday(day) ? loc.holiday : loc.weekday) * (weather === 'rain' ? loc.rain : 1)
  const base = 11 / (demandFactor(eff, ratings, clean) * place)
  return clamp(base * (0.7 + Math.random() * 0.6), 3, 18)
}

function nextDriveInterval(eff: Effects, ratings: number[], day: number, weather: Weather, clean: number): number {
  const loc = activeLocation()
  const place = loc.traffic * (isHoliday(day) ? loc.holiday : loc.weekday) * (weather === 'rain' ? 1.3 : 1)
  const base = 15 / (demandFactor(eff, ratings, clean) * place)
  return clamp(base * (0.7 + Math.random() * 0.6), 5, 26)
}

/** Menu yang benar-benar bisa dibuat di lokasi ini (makanan butuh dapur). */
function menuHere(): RecipeId[] {
  const st = useGameStore.getState()
  return st.upgrades.recipes.filter((id) => getRecipe(id).kind === 'drink' || st.upgrades.kitchen > 0)
}

function pickRecipe(): RecipeId {
  const st = useGameStore.getState()
  const unlocked = menuHere()
  const makeable = unlocked.filter((id) => canMake(st.inventory, getRecipe(id)))
  const pool = makeable.length > 0 && Math.random() < 0.75 ? makeable : unlocked
  const list = pool.length ? pool : RECIPES.map((r) => r.id)
  const hour = hourOf(sim.clock)
  const ws = list.map((id) => recipeWeight(id, st.weather, hour))
  let roll = Math.random() * ws.reduce((a, b) => a + b, 0)
  let chosen = list[0]
  for (let i = 0; i < list.length; i++) {
    roll -= ws[i]
    if (roll <= 0) { chosen = list[i]; break }
  }
  return chosen
}

function makeCustomer(drive: boolean): Customer {
  const st = useGameStore.getState()
  const eff = getEffects(st.upgrades)
  const maxP = (70 + Math.random() * 40) * eff.patienceMult
  const id = sim.nextId++
  const zMax = eff.room.zMax
  const hour = hourOf(sim.clock)
  const dineChance = Math.min(0.95, 0.6 + (st.weather === 'rain' ? 0.2 : 0) + (isHoliday(st.day) ? 0.1 : 0) + (hour >= 18 ? 0.1 : 0))
  const laneX = driveLaneX(st.upgrades.room)
  return {
    id, name: pick(NAMES), look: randomLook(),
    x: drive ? laneX : (Math.random() - 0.5) * 6, z: zMax + (drive ? 10 : 7), rot: Math.PI,
    speed: drive ? 3.0 : 1.7 + Math.random() * 0.5,
    phase: 'enter',
    path: drive ? [driveSlot(sim.driveQueue.length, laneX)] : [{ x: 0, z: zMax + 0.3 }, queueSlot(sim.queue.length)],
    orderStatus: 'none', recipeId: pickRecipe(), payPref: Math.random() < 0.5 ? 'cash' : 'digital',
    patience: maxP, maxPatience: maxP, pickupSpot: -1, seatId: -1, seatRot: 0, seatTimer: 0,
    walking: false, sitting: false, dineIn: !drive && Math.random() < dineChance, angry: false, gone: false, drive,
  }
}

function spawn(drive: boolean): void {
  const c = makeCustomer(drive)
  if (drive) sim.driveQueue.push(c.id)
  else sim.queue.push(c.id)
  sim.list.push(c)
  sim.byId.set(c.id, c)
  commit()
}

function onArrive(c: Customer): void {
  switch (c.phase) {
    case 'enter': c.phase = 'queued'; break
    case 'toPickup': c.phase = 'pickup'; c.rot = Math.PI; break
    case 'toSeat': c.phase = 'seated'; c.sitting = true; c.rot = c.seatRot; c.seatTimer = 10 + Math.random() * 10; break
    case 'leaving': c.gone = true; break
    default: break
  }
}

function move(c: Customer, dt: number): void {
  if (c.path.length === 0) {
    c.walking = false
    return
  }
  const t = c.path[0]
  const dx = t.x - c.x
  const dz = t.z - c.z
  const d = Math.hypot(dx, dz)
  const step = c.speed * dt
  c.walking = true
  if (d <= step) {
    c.x = t.x
    c.z = t.z
    c.path.shift()
    if (c.path.length === 0) {
      c.walking = false
      onArrive(c)
    }
  } else {
    c.x += (dx / d) * step
    c.z += (dz / d) * step
    c.rot = Math.atan2(dx, dz)
  }
}

function leaveAngry(c: Customer, zMax: number): void {
  c.orderStatus = 'none'
  c.angry = true
  sendOut(c, zMax)
  useGameStore.setState((s) => ({
    ratings: [...s.ratings, 1].slice(-30),
    stats: { ...s.stats, lost: s.stats.lost + 1, dayLost: s.stats.dayLost + 1 },
  }))
  useGameStore.getState().toast(`${c.name} pergi karena menunggu terlalu lama`, 'warn')
  sfx('warn')
}

function finishBrew(b: Brewing): void {
  const c = sim.byId.get(b.customerId)
  if (c) c.orderStatus = 'ready'
  const where = c && c.drive ? 'Serahkan di jendela drive-thru.' : 'Serahkan di kasir.'
  useGameStore.getState().toast(`${getRecipe(b.recipeId).name} untuk ${c ? c.name : 'pelanggan'} siap! ${where}`, 'success')
  sfx('bell')
}

function endDay(): void {
  const st = useGameStore.getState()
  const s = st.stats
  const target = dailyTarget(st.level, st.day)
  const met = s.dayRevenue >= target
  const bonus = met ? 20000 + st.level * 5000 : 0
  flushActive()
  const wages = payWages()
  const branchNet = settleSites(st.day, st.weather)
  const report: DailyReport = {
    day: st.day, revenue: s.dayRevenue, target, profit: s.dayProfit, sold: s.daySold, lost: s.dayLost, met, bonus, wages, branchNet,
  }
  useGameStore.setState((cur) => ({
    day: cur.day + 1, clock: 0, money: cur.money + bonus,
    stats: { ...cur.stats, dayRevenue: 0, dayProfit: 0, daySold: 0, dayLost: 0, targetsMet: cur.stats.targetsMet + (met ? 1 : 0) },
    dailyReport: report, modal: 'daily', weather: rollDailyWeather(),
  }))
  sim.clock = 0
  refreshCandidates()
  {
    const nd = st.day + 1
    const hol = holidayName(nd)
    const wx = useGameStore.getState().weather === 'rain' ? 'hujan' : 'cerah'
    useGameStore.getState().toast(`Hari ${nd} (${dayName(nd)})${hol ? ` - ${hol}, pelanggan lebih ramai!` : ''} Cuaca: ${wx}.`, 'info')
  }
  if (bonus > 0) addTransaction({ type: 'aid', label: `Bonus target harian hari ${report.day}`, amount: bonus })
  addXp(met ? 60 : 20)
  checkAchievements()
  useGameStore.getState().save(true)
}

/** Cegah game macet: jika tidak ada bahan dan uang menipis, beri bantuan modal. */
function softlockCheck(): void {
  const st = useGameStore.getState()
  if (sim.brews.length > 0 || st.money >= 90000) return
  const anyMakeable = menuHere().some((id) => canMake(st.inventory, getRecipe(id)))
  if (anyMakeable) return
  useGameStore.setState((s) => ({ money: s.money + 150000 }))
  addTransaction({ type: 'aid', label: 'Bantuan modal darurat', amount: 150000 })
  st.toast('Bantuan modal darurat Rp150.000 diterima. Belanja bahan di toko pemasok!', 'info')
}

function updateQueue(ids: number[], slotOf: (i: number) => { x: number; z: number }): boolean {
  let changed = false
  ids.forEach((id, i) => {
    const c = sim.byId.get(id)
    if (!c) return
    const slot = slotOf(i)
    if (c.phase === 'enter') {
      if (c.path.length > 0) c.path[c.path.length - 1] = slot
    } else if (c.phase === 'queued') {
      if (Math.hypot(slot.x - c.x, slot.z - c.z) > 0.05) {
        c.path = [slot]
      } else {
        c.rot = Math.PI
        if (i === 0 && c.orderStatus === 'none') {
          c.orderStatus = 'waiting'
          sfx('order')
          changed = true
        }
      }
    }
  })
  return changed
}

export function tickSimulation(rawDt: number): void {
  const st = useGameStore.getState()
  if (st.screen !== 'playing' || PAUSING.includes(st.modal)) return
  const dt = Math.min(rawDt, 0.1)
  const eff = getEffects(st.upgrades)
  const zMax = eff.room.zMax
  let changed = false

  sim.clock += dt
  sim.activeAcc += dt
  if (sim.clock >= DAY_SECONDS) {
    endDay()
    return
  }
  if (sim.cleanCooldown > 0) sim.cleanCooldown -= dt

  // Pelanggan datang terus-menerus: jika kosong, pelanggan baru muncul dalam ~1 detik.
  const walkIns = sim.list.filter((c) => !c.drive)
  const servicing = walkIns.filter((c) => c.phase === 'enter' || c.phase === 'queued' || c.phase === 'toPickup' || c.phase === 'pickup').length
  const present = walkIns.filter((c) => c.phase !== 'leaving').length
  if (st.shopOpen) {
    if (present === 0) sim.spawnTimer = Math.min(sim.spawnTimer, 1.2)
    sim.spawnTimer -= dt
    if (sim.spawnTimer <= 0 && servicing < eff.maxCustomers && sim.queue.length < eff.queueMax) {
      spawn(false)
      sim.spawnTimer = nextInterval(eff, st.ratings, st.day, st.weather, st.cleanliness)
    }
    if (eff.hasDrive) {
      const drivePresent = sim.list.filter((c) => c.drive && c.phase !== 'leaving').length
      if (drivePresent === 0) sim.driveTimer = Math.min(sim.driveTimer, 3)
      sim.driveTimer -= dt
      if (sim.driveTimer <= 0 && sim.driveQueue.length < eff.driveQueueMax) {
        spawn(true)
        sim.driveTimer = nextDriveInterval(eff, st.ratings, st.day, st.weather, st.cleanliness)
      }
    }
  }

  if (updateQueue(sim.queue, queueSlot)) changed = true
  const laneX = driveLaneX(st.upgrades.room)
  if (updateQueue(sim.driveQueue, (i) => driveSlot(i, laneX))) changed = true

  for (const c of sim.list) {
    move(c, dt)
    const waiting = c.phase === 'enter' || c.phase === 'queued' || c.phase === 'toPickup' || c.phase === 'pickup'
    if (waiting && c.orderStatus !== 'brewing') {
      c.patience -= dt * (c.orderStatus === 'none' ? 0.6 : 1)
      if (c.patience <= 0) {
        leaveAngry(c, zMax)
        changed = true
      }
    }
    if (c.phase === 'seated') {
      c.seatTimer -= dt
      if (c.seatTimer <= 0) {
        sendOut(c, zMax)
        changed = true
      }
    }
  }

  tickStaff(dt)

  // Seduh dan panggang berjalan paralel sesuai jumlah slot mesin dan oven.
  const finished: Brewing[] = []
  for (const b of sim.brews) {
    b.remaining -= dt
    if (b.remaining <= 0) finished.push(b)
  }
  if (finished.length > 0) {
    sim.brews = sim.brews.filter((b) => b.remaining > 0)
    finished.forEach(finishBrew)
    changed = true
  }
  let mp = 0
  let kp = 0
  let mOn = false
  let kOn = false
  for (const b of sim.brews) {
    const p = 1 - Math.max(0, b.remaining) / b.total
    if (b.station === 'machine') { mOn = true; mp = Math.max(mp, p) } else { kOn = true; kp = Math.max(kp, p) }
  }
  live.brewing = mOn
  live.brewProgress = mp
  live.kitchenBusy = kOn
  live.kitchenProgress = kp

  const before = sim.list.length
  sim.list = sim.list.filter((c) => {
    if (c.gone) {
      sim.byId.delete(c.id)
      return false
    }
    return true
  })
  if (sim.list.length !== before) changed = true

  sim.weatherTimer -= dt
  if (sim.weatherTimer <= 0) {
    sim.weatherTimer = 60 + Math.random() * 60
    if (st.weather === 'sunny' && Math.random() < 0.2) {
      useGameStore.setState({ weather: 'rain' })
      st.toast('Hujan mulai turun. Pelanggan lebih suka minuman panas.', 'info')
    } else if (st.weather === 'rain' && Math.random() < 0.5) {
      useGameStore.setState({ weather: 'sunny' })
      st.toast('Hujan reda. Cuaca kembali cerah.', 'info')
    }
  }

  sim.aidTimer += dt
  if (sim.aidTimer > 4) {
    sim.aidTimer = 0
    softlockCheck()
  }
  sim.autosave += dt
  if (sim.autosave > 30) {
    sim.autosave = 0
    useGameStore.getState().save(true)
  }

  sim.accum += dt
  if (changed || sim.accum >= 0.25) {
    sim.accum = 0
    useGameStore.setState({ clock: sim.clock })
    flushActive()
    commit()
  }
}
