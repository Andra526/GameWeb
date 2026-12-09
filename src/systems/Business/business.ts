import { useGameStore, type GameState } from '../../store/gameStore'
import type { LogoId, Site, SiteData, Weather } from '../../store/types'
import { DAY_SECONDS } from '../../config'
import { addTransaction, checkAchievements, getRating, spendMoney } from '../Economy/economy'
import { getEffects } from '../Economy/upgrades'
import { getRecipe, recipeCost } from '../Recipe/recipes'
import { isHoliday } from '../Environment/calendar'
import { ratingOf, totalWages } from '../Staff/staff'
import { sfx } from '../Audio/audio'
import { resetPlayer } from '../../game/Player/input'
import { flushActive, resetSim, sim } from '../Order/simState'
import { BRANCH_REQ, BUYABLE, MAX_BRANCHES, getLocation, siteLabel } from './locations'
import { freshSiteData } from './siteData'

export function renameBrand(name: string): boolean {
  const n = name.trim()
  const st = useGameStore.getState()
  if (n.length < 2 || n.length > 24) {
    st.toast('Nama kedai harus 2 sampai 24 karakter', 'warn')
    return false
  }
  useGameStore.setState((s) => ({ brand: { ...s.brand, name: n } }))
  st.toast(`Kedaimu sekarang bernama "${n}"`, 'success')
  sfx('coin')
  checkAchievements()
  return true
}
export const setLogo = (logo: LogoId): void => useGameStore.setState((s) => ({ brand: { ...s.brand, logo } }))
export const setBrandColor = (color: string): void => useGameStore.setState((s) => ({ brand: { ...s.brand, color } }))

export const siteName = (site: Site, brand: string): string => siteLabel(brand, getLocation(site.locationId))

const snapshot = (s: GameState): SiteData => ({
  inventory: s.inventory, upgrades: s.upgrades, layout: s.layout, style: s.style, staff: s.staff,
  cleanliness: s.cleanliness, shopOpen: s.shopOpen, ratings: s.ratings,
})

/** Ada pesanan yang sedang berjalan di lokasi aktif (akan dibatalkan jika pindah)? */
export const hasPendingOrders = (): boolean =>
  sim.list.some((c) => c.orderStatus === 'accepted' || c.orderStatus === 'brewing' || c.orderStatus === 'ready')

/** Pindah ke lokasi lain: lokasi lama disimpan, lokasi tujuan dimuat dan bisa langsung dimainkan dan dikelola. */
export function travelTo(id: number): boolean {
  flushActive()
  const st = useGameStore.getState()
  if (id === st.activeSiteId) return false
  const target = st.sites.find((x) => x.id === id)
  if (!target || !target.data) return false
  const d = target.data
  const snap = snapshot(st)
  const sites = st.sites.map((x) => (x.id === st.activeSiteId ? { ...x, data: snap } : x.id === id ? { ...x, data: null } : x))
  useGameStore.setState({
    sites, activeSiteId: id,
    inventory: d.inventory, upgrades: d.upgrades, layout: d.layout, style: d.style, staff: d.staff,
    cleanliness: d.cleanliness, shopOpen: d.shopOpen, ratings: d.ratings,
    modal: null, editSel: null, editMoving: false, nearStation: null, candidates: [],
  })
  resetSim(st.clock)
  resetPlayer()
  useGameStore.getState().toast(`Kamu tiba di ${siteName(target, st.brand.name)}. Kelola langsung dari sini!`, 'success')
  sfx('bell')
  useGameStore.getState().save(true)
  return true
}

/** Beli properti dan buka cabang baru. Mengembalikan id lokasi baru, atau 0 jika gagal. */
export function openBranch(locationId: string): number {
  const st = useGameStore.getState()
  const loc = BUYABLE.find((l) => l.id === locationId)
  if (!loc) return 0
  const branches = st.sites.length - 1
  if (branches >= MAX_BRANCHES) {
    st.toast('Jumlah cabang sudah maksimal', 'warn')
    return 0
  }
  const req = BRANCH_REQ[branches]
  if (st.level < req) {
    st.toast(`Cabang berikutnya butuh level kedai ${req}`, 'warn')
    return 0
  }
  if (st.sites.some((x) => x.locationId === locationId)) {
    st.toast('Kamu sudah punya cabang di lokasi ini', 'warn')
    return 0
  }
  if (!spendMoney(loc.price, 'upgrade', `Beli properti: ${loc.name}`)) return 0
  const id = st.siteSeq + 1
  useGameStore.setState((s) => ({
    sites: [...s.sites, {
      id, locationId, since: s.day, activeSeconds: 0, totalRevenue: 0, totalProfit: 0, lastRevenue: 0, lastProfit: 0,
      data: freshSiteData(s.upgrades.recipes, locationId),
    }],
    siteSeq: id,
  }))
  st.toast(`Cabang ${loc.name} dibuka! Kunjungi untuk mengelolanya.`, 'success')
  sfx('levelup')
  checkAchievements()
  return id
}

export function sellBranch(id: number): boolean {
  const st = useGameStore.getState()
  const site = st.sites.find((x) => x.id === id)
  if (!site || id === st.activeSiteId || getLocation(site.locationId).main) return false
  const loc = getLocation(site.locationId)
  const refund = Math.round(loc.price * 0.6)
  useGameStore.setState((s) => ({ sites: s.sites.filter((x) => x.id !== id), money: s.money + refund }))
  addTransaction({ type: 'aid', label: `Jual properti cabang ${loc.name}`, amount: refund }, loc.short)
  st.toast(`Cabang ditutup. Properti terjual Rp${refund.toLocaleString('id-ID')}`, 'info')
  return true
}

/**
 * Pergantian hari: lokasi yang tidak kamu kunjungi tetap beroperasi (disimulasikan) selama bagian hari
 * saat kamu tidak ada di sana. Butuh kasir dan barista. Gaji lokasi lain dibayar di sini.
 */
export function settleSites(day: number, weather: Weather): number {
  const st = useGameStore.getState()
  const holiday = isHoliday(day)
  const grating = getRating(st.ratings)
  const ratingMod = grating > 0 ? 0.75 + 0.1 * grating : 1
  let totalNet = 0
  let totalRev = 0
  const updated = st.sites.map((site) => {
    const active = site.id === st.activeSiteId
    const data = active ? snapshot(st) : site.data
    if (!data) return { ...site, activeSeconds: 0 }
    const loc = getLocation(site.locationId)
    const absent = Math.max(0, 1 - site.activeSeconds / DAY_SECONDS)
    const cashiers = data.staff.filter((s) => s.role === 'cashier')
    const baristas = data.staff.filter((s) => s.role === 'barista')
    let served = 0
    let revenue = 0
    let cogs = 0
    if (absent > 0.02 && cashiers.length > 0 && baristas.length > 0) {
      const eff = getEffects(data.upgrades)
      const recipes = data.upgrades.recipes.filter((id) => getRecipe(id).kind === 'drink' || data.upgrades.kitchen > 0).map(getRecipe)
      const core = [...cashiers, ...baristas]
      const avgR = core.reduce((a, s) => a + ratingOf(s), 0) / core.length
      let capacity = 18 * Math.min(cashiers.length, baristas.length) * (0.6 + 0.2 * avgR)
      if (eff.hasDrive && data.staff.some((s) => s.role === 'driver')) capacity *= 1.2
      if (data.upgrades.kitchen > 0 && data.staff.some((s) => s.role === 'baker')) capacity *= 1.15
      const clean = data.staff.some((s) => s.role === 'cleaner') ? Math.max(data.cleanliness, 90) : data.cleanliness
      const demand = 28 * loc.traffic * (holiday ? loc.holiday : loc.weekday) * (weather === 'rain' ? loc.rain : 1)
        * eff.spawnMult * ratingMod * (0.75 + 0.25 * (clean / 100)) * (0.85 + Math.random() * 0.3)
      served = Math.floor(Math.min(demand, capacity) * absent)
      const avgPrice = recipes.reduce((a, r) => a + r.price, 0) / recipes.length
      const avgCost = recipes.reduce((a, r) => a + recipeCost(r), 0) / recipes.length
      revenue = Math.round(served * avgPrice)
      cogs = Math.round(served * avgCost)
    }
    const wages = active ? 0 : totalWages(data.staff)
    const maint = loc.main ? 0 : Math.round(loc.price * 0.0015)
    const net = revenue - cogs - wages - maint
    totalNet += net
    totalRev += revenue
    if (revenue > 0 || wages > 0 || maint > 0) {
      addTransaction({ type: 'branch', label: `Hasil harian ${siteName(site, st.brand.name)} (${served} porsi)`, amount: net }, loc.short)
    }
    const keepLast = active && revenue === 0
    return {
      ...site,
      activeSeconds: 0,
      lastRevenue: keepLast ? site.lastRevenue : revenue,
      lastProfit: keepLast ? site.lastProfit : net,
      totalRevenue: site.totalRevenue + revenue,
      totalProfit: site.totalProfit + net,
      data: active ? null : { ...data, staff: data.staff.map((s) => ({ ...s, energy: 100 })) },
    }
  })
  useGameStore.setState((s) => ({
    sites: updated,
    money: Math.max(0, s.money + totalNet),
    stats: { ...s.stats, branchRevenue: s.stats.branchRevenue + totalRev, branchProfit: s.stats.branchProfit + totalNet },
  }))
  return totalNet
}
