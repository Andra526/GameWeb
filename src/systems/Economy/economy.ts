import { useGameStore } from '../../store/gameStore'
import type { Transaction } from '../../store/types'
import { formatClock } from '../../utils/format'
import { MAX_LEVEL } from '../../config'
import { ACHIEVEMENTS } from './achievements'
import { applyUpgrade, getOffers, unlockText } from './upgrades'
import { sfx } from '../Audio/audio'
import { getLocation } from '../Business/locations'
import type { RecipeId } from '../../store/types'

export const xpNeeded = (level: number): number => Math.round(60 * Math.pow(level, 1.6))
export const dailyTarget = (level: number, day: number): number =>
  100000 + level * 50000 + Math.min(day - 1, 20) * 10000
export const getRating = (ratings: number[]): number =>
  ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0

export function addTransaction(t: Omit<Transaction, 'id' | 'day' | 'time'>, siteShort?: string): void {
  useGameStore.setState((s) => {
    const active = s.sites.find((x) => x.id === s.activeSiteId)
    const tag = siteShort ?? (s.sites.length > 1 && active ? getLocation(active.locationId).short : '')
    const tx: Transaction = { ...t, label: tag ? `[${tag}] ${t.label}` : t.label, id: s.txSeq + 1, day: s.day, time: formatClock(s.clock) }
    return { txSeq: s.txSeq + 1, history: [tx, ...s.history].slice(0, 300) }
  })
}

export function spendMoney(amount: number, type: 'purchase' | 'upgrade' | 'staff', label: string): boolean {
  const st = useGameStore.getState()
  if (st.money < amount) {
    st.toast('Saldo tidak cukup', 'warn')
    sfx('warn')
    return false
  }
  useGameStore.setState((s) => ({
    money: s.money - amount,
    stats: {
      ...s.stats,
      spentIngredients: s.stats.spentIngredients + (type === 'purchase' ? amount : 0),
      spentUpgrades: s.stats.spentUpgrades + (type === 'upgrade' ? amount : 0),
      staffCost: s.stats.staffCost + (type === 'staff' ? amount : 0),
    },
  }))
  addTransaction({ type, label, amount: -amount })
  return true
}

export function addXp(amount: number): void {
  const before = useGameStore.getState().level
  useGameStore.setState((s) => {
    let xp = s.xp + amount
    let level = s.level
    while (level < MAX_LEVEL && xp >= xpNeeded(level)) {
      xp -= xpNeeded(level)
      level++
    }
    if (level >= MAX_LEVEL) xp = Math.min(xp, xpNeeded(MAX_LEVEL) - 1)
    return { xp, level }
  })
  const st = useGameStore.getState()
  if (st.level > before) {
    const unlocks: string[] = []
    for (let l = before + 1; l <= st.level; l++) {
      const t = unlockText(l)
      if (t) unlocks.push(t)
    }
    st.toast(`Naik ke level ${st.level}! ${unlocks.join(' ')}`, 'success')
    sfx('levelup')
    checkAchievements()
  }
}

export function checkAchievements(): void {
  const s = useGameStore.getState()
  const ctx = { stats: s.stats, level: s.level, ratings: s.ratings, upgrades: s.upgrades, branchCount: s.sites.length - 1, renamed: s.brand.name !== 'Kedai Kopiku' }
  const fresh = ACHIEVEMENTS.filter((a) => !s.achievements.includes(a.id) && a.test(ctx))
  if (!fresh.length) return
  useGameStore.setState({ achievements: [...s.achievements, ...fresh.map((a) => a.id)] })
  fresh.forEach((a) => s.toast(`Pencapaian: ${a.name}`, 'success'))
  sfx('levelup')
  addXp(25 * fresh.length)
}

export function purchaseUpgrade(key: string): boolean {
  const st = useGameStore.getState()
  const offer = getOffers(st.upgrades).find((o) => o.key === key)
  if (!offer || offer.maxed) return false
  if (st.level < offer.reqLevel) {
    st.toast(`Butuh level kedai ${offer.reqLevel}`, 'warn')
    return false
  }
  if (offer.blocked) {
    st.toast(offer.blocked, 'warn')
    return false
  }
  if (!spendMoney(offer.price, 'upgrade', `Upgrade: ${offer.name}`)) return false
  useGameStore.setState((s) => ({ upgrades: applyUpgrade(s.upgrades, key) }))
  if (key.startsWith('recipe:')) {
    // Menu milik merek: resep baru ikut terbuka di semua lokasi.
    const rid = key.slice(7) as RecipeId
    useGameStore.setState((s) => ({
      sites: s.sites.map((x) => (x.data && !x.data.upgrades.recipes.includes(rid)
        ? { ...x, data: { ...x.data, upgrades: { ...x.data.upgrades, recipes: [...x.data.upgrades.recipes, rid] } } }
        : x)),
    }))
  }
  st.toast(`${offer.name} terpasang!`, 'success')
  sfx('levelup')
  checkAchievements()
  return true
}
