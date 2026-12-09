import { DAY_SECONDS } from '../config'

export const formatRupiah = (v: number): string =>
  (v < 0 ? '-' : '') + 'Rp' + Math.abs(Math.round(v)).toLocaleString('id-ID')

/** Detik hari ini -> jam permainan (06:00 - 24:00). */
export function formatClock(sec: number): string {
  const mins = 360 + (Math.min(sec, DAY_SECONDS) / DAY_SECONDS) * 1080
  const h = Math.floor(mins / 60) % 24
  const m = Math.floor(mins % 60)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export const hourOf = (sec: number): number => 6 + (sec / DAY_SECONDS) * 18

export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v))

export function lerpAngle(a: number, b: number, t: number): number {
  const d = ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI
  return a + d * t
}
