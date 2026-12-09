import type { LogoId } from '../../store/types'

export interface Location {
  id: string
  name: string
  short: string
  desc: string
  main?: boolean
  traffic: number
  price: number
  /** Pengali kedatangan hari kerja / hari libur / saat hujan (kedai utama = 1 / 1,6 / 0,85). */
  weekday: number
  holiday: number
  rain: number
  /** Gaya awal kedai di lokasi ini + warna lingkungan sekitar. */
  wall: string
  floor: string
  ground: string
  bld1: string
  bld2: string
}

export const LOCATIONS: Location[] = [
  { id: 'pusat', name: 'Pusat Kota', short: 'Pusat', desc: 'Kedai pertamamu.', main: true, traffic: 1.0, price: 0, weekday: 1.0, holiday: 1.6, rain: 0.85, wall: 'krem', floor: 'checker', ground: '#9fb8a0', bld1: '#d8b79a', bld2: '#a9c1b4' },
  { id: 'perumahan', name: 'Perumahan', short: 'Perumahan', desc: 'Stabil dan ramai saat libur, sepi kalau hujan.', traffic: 1.0, price: 2_000_000, weekday: 1.0, holiday: 1.6, rain: 0.7, wall: 'kuning', floor: 'sagetile', ground: '#a9c49a', bld1: '#e0c9a6', bld2: '#c9d6b8' },
  { id: 'kampus', name: 'Dekat Kampus', short: 'Kampus', desc: 'Ramai di hari kuliah, sepi di hari libur.', traffic: 1.2, price: 2_500_000, weekday: 1.2, holiday: 0.7, rain: 0.9, wall: 'biru', floor: 'checker', ground: '#b4c4a0', bld1: '#b8c6d9', bld2: '#d9c7b8' },
  { id: 'wisata', name: 'Kawasan Wisata', short: 'Wisata', desc: 'Sangat ramai saat libur, sepi saat hujan.', traffic: 1.3, price: 3_500_000, weekday: 0.9, holiday: 2.0, rain: 0.6, wall: 'putih', floor: 'wood', ground: '#c8c7a0', bld1: '#e6b9a0', bld2: '#a8cbb8' },
  { id: 'stasiun', name: 'Stasiun', short: 'Stasiun', desc: 'Pekerja komuter, terbaik di hari kerja.', traffic: 1.4, price: 4_000_000, weekday: 1.4, holiday: 0.9, rain: 0.95, wall: 'cokelat', floor: 'slate', ground: '#a8a89a', bld1: '#b0b4c0', bld2: '#c9b49c' },
  { id: 'mall', name: 'Pusat Perbelanjaan', short: 'Mall', desc: 'Ramai terus, makin ramai saat libur dan hujan.', traffic: 1.5, price: 5_000_000, weekday: 1.1, holiday: 1.7, rain: 1.2, wall: 'putih', floor: 'terracotta', ground: '#b9b5a8', bld1: '#c9a3b8', bld2: '#a3b9c9' },
]
export const BUYABLE = LOCATIONS.filter((l) => !l.main)
export const getLocation = (id: string): Location => LOCATIONS.find((l) => l.id === id) ?? LOCATIONS[0]
export const siteLabel = (brand: string, loc: Location): string => (loc.main ? brand : `${brand} ${loc.name}`)

export const BRANCH_REQ = [6, 10, 14]
export const MAX_BRANCHES = 3
export const LOGOS: LogoId[] = ['coffee', 'leaf', 'star', 'heart', 'flame', 'moon', 'sun', 'crown']
