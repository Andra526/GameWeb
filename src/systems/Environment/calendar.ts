import type { RecipeId, Weather } from '../../store/types'
import { clamp } from '../../utils/format'

const DAY_NAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
export const dayName = (day: number): string => DAY_NAMES[(day - 1) % 7]

/** Nama hari libur (akhir pekan atau libur nasional tiap 12 hari), atau null jika hari biasa. */
export function holidayName(day: number): string | null {
  const n = (day - 1) % 7
  if (n === 5 || n === 6) return 'Akhir pekan'
  if (day % 12 === 0) return 'Libur nasional'
  return null
}
export const isHoliday = (day: number): boolean => holidayName(day) !== null

export const rollDailyWeather = (): Weather => (Math.random() < 0.3 ? 'rain' : 'sunny')

export type Phase = 'Pagi' | 'Siang' | 'Sore' | 'Malam'
export function phaseName(hour: number): Phase {
  if (hour < 11) return 'Pagi'
  if (hour < 15) return 'Siang'
  if (hour < 18) return 'Sore'
  return 'Malam'
}

/** Tingkat cahaya alami 0..1 berdasarkan jam (06:00 - 24:00). */
export function daylightAt(h: number): number {
  if (h < 7.5) return 0.55 + 0.45 * clamp((h - 6) / 1.5, 0, 1)
  if (h < 16.5) return 1
  if (h < 18.5) return 1 - 0.82 * ((h - 16.5) / 2)
  return 0.18 - 0.06 * clamp((h - 18.5) / 5.5, 0, 1)
}

const FOOD: RecipeId[] = ['donut', 'bread', 'croissant', 'sandwich']
const HOT: RecipeId[] = ['espresso', 'americano', 'cappuccino', 'latte', 'mocha', 'caramel']
/** Bobot pilihan menu: hujan -> minuman panas, cerah -> minuman dingin lebih diminati. */
export function recipeWeight(id: RecipeId, weather: Weather, hour: number): number {
  if (FOOD.includes(id)) return hour < 11 ? 1.2 : 0.8
  const hot = HOT.includes(id)
  let w = 1
  if (weather === 'rain') w *= hot ? 1.6 : 0.4
  else if (!hot) w *= 1.8
  if (hour < 11 && (id === 'espresso' || id === 'americano')) w *= 1.3
  return w
}
