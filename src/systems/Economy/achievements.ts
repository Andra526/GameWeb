import type { Stats, UpgradeState } from '../../store/types'

export interface AchievementCtx {
  stats: Stats
  level: number
  ratings: number[]
  upgrades: UpgradeState
  branchCount: number
  renamed: boolean
}
export interface AchievementDef { id: string; name: string; desc: string; test: (c: AchievementCtx) => boolean }

const avg = (r: number[]) => (r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0)

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_sale', name: 'Penjualan pertama', desc: 'Layani 1 pelanggan.', test: (c) => c.stats.sold >= 1 },
  { id: 'sold_10', name: 'Barista pemula', desc: 'Jual 10 minuman.', test: (c) => c.stats.sold >= 10 },
  { id: 'sold_50', name: 'Barista andalan', desc: 'Jual 50 minuman.', test: (c) => c.stats.sold >= 50 },
  { id: 'sold_200', name: 'Raja kopi', desc: 'Jual 200 minuman.', test: (c) => c.stats.sold >= 200 },
  { id: 'rev_1m', name: 'Satu juta pertama', desc: 'Total pendapatan Rp1.000.000.', test: (c) => c.stats.revenue >= 1_000_000 },
  { id: 'rev_10m', name: 'Sepuluh juta', desc: 'Total pendapatan Rp10.000.000.', test: (c) => c.stats.revenue >= 10_000_000 },
  { id: 'level_5', name: 'Kedai berkembang', desc: 'Capai level 5.', test: (c) => c.level >= 5 },
  { id: 'level_10', name: 'Kedai terkenal', desc: 'Capai level 10.', test: (c) => c.level >= 10 },
  { id: 'five_star', name: 'Pelanggan puas', desc: 'Rating 4,5+ dari minimal 10 ulasan.', test: (c) => c.ratings.length >= 10 && avg(c.ratings) >= 4.5 },
  { id: 'target_1', name: 'Target tercapai', desc: 'Capai target harian 1 kali.', test: (c) => c.stats.targetsMet >= 1 },
  { id: 'full_menu', name: 'Menu lengkap', desc: 'Buka semua 7 resep.', test: (c) => c.upgrades.recipes.length >= 7 },
  { id: 'decorator', name: 'Dekorator', desc: 'Pasang 4 dekorasi atau lebih.', test: (c) => c.upgrades.decor.length >= 4 },
  { id: 'first_branch', name: 'Pengusaha', desc: 'Buka cabang pertama.', test: (c) => c.branchCount >= 1 },
  { id: 'network_3', name: 'Jaringan kedai', desc: 'Punya 3 cabang.', test: (c) => c.branchCount >= 3 },
  { id: 'rebrand', name: 'Merek sendiri', desc: 'Ganti nama kedai.', test: (c) => c.renamed },
  { id: 'pro_machine', name: 'Mesin pro', desc: 'Pasang mesin profesional.', test: (c) => c.upgrades.machine >= 2 },
  { id: 'big_shop', name: 'Kedai luas', desc: 'Perbesar kedai ke ukuran maksimal.', test: (c) => c.upgrades.room >= 2 },
]
