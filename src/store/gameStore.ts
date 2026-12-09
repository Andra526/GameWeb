import { create } from 'zustand'
import type {
  Brewing, Candidate, Customer, DailyReport, EditSel, ModalId, Persist, Receipt, SaveData, Settings, ShopLayout, Stats, StationId, Toast,
} from './types'
import { buildDefaultLayout } from '../game/World/layout'
import { migrateBranch } from '../systems/Business/siteData'
import { START_MONEY } from '../config'
import { STARTING_STOCK } from '../systems/Inventory/ingredients'
import { INITIAL_UPGRADES } from '../systems/Economy/upgrades'
import { loadGame, loadSettings, saveGame, saveSettings } from '../systems/SaveSystem'
import { setVolumes, startMusic, stopMusic } from '../systems/Audio/audio'

export const EMPTY_STATS: Stats = {
  revenue: 0, spentIngredients: 0, spentUpgrades: 0, fees: 0, staffCost: 0, branchRevenue: 0, branchProfit: 0, cogs: 0, sold: 0, lost: 0, targetsMet: 0,
  dayRevenue: 0, dayProfit: 0, daySold: 0, dayLost: 0,
}

export function freshPersist(): Persist {
  return {
    money: START_MONEY, level: 1, xp: 0, day: 1, clock: 0,
    inventory: { ...STARTING_STOCK },
    upgrades: { ...INITIAL_UPGRADES, decor: [], recipes: [...INITIAL_UPGRADES.recipes] },
    history: [], stats: { ...EMPTY_STATS }, achievements: [], ratings: [], txSeq: 0, staff: [], staffSeq: 0, shopOpen: true,
    brand: { name: 'Kedai Kopiku', logo: 'coffee', color: '#8fae8b' },
    sites: [{ id: 1, locationId: 'pusat', since: 1, activeSeconds: 0, totalRevenue: 0, totalProfit: 0, lastRevenue: 0, lastProfit: 0, data: null }],
    siteSeq: 1, activeSiteId: 1,
    style: { wall: 'krem', floor: 'checker', tableColor: 'kayu' },
    layout: buildDefaultLayout(2, [], 0),
    weather: 'sunny',
    cleanliness: 100,
  }
}

function freshRuntime() {
  return {
    modal: null as ModalId | null,
    nearStation: null as StationId | null,
    customers: [] as Customer[],
    brews: [] as Brewing[],
    candidates: [] as Candidate[],
    toasts: [] as Toast[],
    receipt: null as Receipt | null,
    dailyReport: null as DailyReport | null,
    editSel: null as EditSel | null,
    editMoving: false,
  }
}

export interface GameState extends Persist {
  screen: 'menu' | 'playing'
  modal: ModalId | null
  nearStation: StationId | null
  customers: Customer[]
  brews: Brewing[]
  candidates: Candidate[]
  toasts: Toast[]
  receipt: Receipt | null
  dailyReport: DailyReport | null
  editSel: EditSel | null
  editMoving: boolean
  settings: Settings

  startNewGame: () => void
  continueGame: () => boolean
  save: (silent?: boolean) => void
  backToMenu: () => void
  openModal: (m: ModalId) => void
  closeModal: () => void
  toast: (text: string, kind?: Toast['kind']) => void
  showReceipt: (r: Receipt) => void
  setSettings: (p: Partial<Settings>) => void
}

let toastSeq = 0
const initialSettings = loadSettings()
setVolumes(initialSettings)

export const useGameStore = create<GameState>()((set, get) => ({
  screen: 'menu',
  ...freshPersist(),
  ...freshRuntime(),
  settings: initialSettings,

  startNewGame: () => {
    set({ ...freshPersist(), ...freshRuntime(), screen: 'playing' })
    startMusic()
    const t = get().toast
    t('Selamat datang di kedaimu! Pelanggan pertama sebentar lagi datang.', 'info')
    t('Alur: Kasir (E) terima pesanan, Mesin kopi (E) buat minuman, Kasir (E) serahkan dan bayar.', 'info')
  },

  continueGame: () => {
    const d = loadGame()
    if (!d) return false
    const base = freshPersist()
    const mergedUp = { ...base.upgrades, ...d.upgrades }
    const layout: ShopLayout = (d.layout as ShopLayout | undefined) ?? buildDefaultLayout(mergedUp.tables, mergedUp.decor, mergedUp.room)
    const dd = d as SaveData
    let sites = dd.sites
    let siteSeq = dd.siteSeq
    if (!sites || sites.length === 0) {
      sites = [{ id: 1, locationId: 'pusat', since: 1, activeSeconds: 0, totalRevenue: 0, totalProfit: 0, lastRevenue: 0, lastProfit: 0, data: null }]
      for (const b of dd.branches ?? []) sites.push(migrateBranch(b, mergedUp.recipes))
      siteSeq = sites.length
    }
    set({
      ...base, ...d,
      sites, siteSeq: siteSeq ?? sites.length, activeSiteId: dd.activeSiteId ?? 1,
      layout,
      upgrades: { ...mergedUp, tables: layout.tables.length, decor: layout.decor.map((x) => x.type) },
      stats: { ...base.stats, ...d.stats },
      inventory: { ...base.inventory, ...d.inventory },
      ...freshRuntime(),
      screen: 'playing',
    })
    startMusic()
    get().toast('Progres dimuat. Selamat bekerja lagi!', 'success')
    return true
  },

  save: (silent) => {
    const s = get()
    const data: SaveData = {
      version: 2, money: s.money, level: s.level, xp: s.xp, day: s.day, clock: s.clock,
      inventory: s.inventory, upgrades: s.upgrades, history: s.history, stats: s.stats,
      achievements: s.achievements, ratings: s.ratings, txSeq: s.txSeq, staff: s.staff, staffSeq: s.staffSeq, shopOpen: s.shopOpen,
      cleanliness: s.cleanliness, brand: s.brand, sites: s.sites, siteSeq: s.siteSeq, activeSiteId: s.activeSiteId, style: s.style, layout: s.layout, weather: s.weather,
    }
    saveGame(data)
    if (!silent) s.toast('Game tersimpan', 'success')
  },

  backToMenu: () => {
    stopMusic()
    set({ ...freshRuntime(), screen: 'menu' })
  },

  openModal: (m) => set({ modal: m }),
  closeModal: () => set((s) => ({ modal: null, editSel: null, editMoving: false, dailyReport: s.modal === 'daily' ? null : s.dailyReport })),

  toast: (text, kind = 'info') => {
    const id = ++toastSeq
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, text, kind }] }))
    window.setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4500)
  },

  showReceipt: (r) => {
    set({ receipt: r })
    window.setTimeout(() => set((s) => (s.receipt?.id === r.id ? { receipt: null } : {})), 7000)
  },

  setSettings: (p) => {
    const next = { ...get().settings, ...p }
    setVolumes(next)
    saveSettings(next)
    set({ settings: next })
  },
}))
