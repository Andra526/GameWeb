import { useGameStore } from '../../store/gameStore'
import type { Candidate, Look, Staff, StaffRole } from '../../store/types'
import { addTransaction, spendMoney } from '../Economy/economy'
import { sfx } from '../Audio/audio'

export interface RoleInfo {
  name: string
  desc: string
  reqLevel: number
  max: number
  needs?: 'kitchen' | 'drive'
  apron: string
  shirt: string
}

export const ROLES: Record<StaffRole, RoleInfo> = {
  cashier: { name: 'Kasir', desc: 'Menerima pesanan di antrean dan menerima pembayaran pelanggan yang masuk.', reqLevel: 2, max: 4, apron: '#8fae8b', shirt: '#f5ecd9' },
  barista: { name: 'Barista', desc: 'Membuat minuman dari pesanan yang sudah diterima. Lebih banyak barista butuh lebih banyak slot mesin.', reqLevel: 2, max: 4, apron: '#6f4e37', shirt: '#e6d3b3' },
  baker: { name: 'Koki roti', desc: 'Mengurus pesanan makanan (donat, roti, croissant, sandwich) di dapur.', reqLevel: 3, max: 3, needs: 'kitchen', apron: '#e0b05a', shirt: '#fffaf0' },
  cleaner: { name: 'OB (kebersihan)', desc: 'Berkeliling membersihkan kedai supaya pelanggan tetap puas.', reqLevel: 2, max: 3, apron: '#7aa6c2', shirt: '#c3d6e3' },
  stocker: { name: 'Staf gudang', desc: 'Belanja ulang bahan yang menipis otomatis (biaya +10%).', reqLevel: 4, max: 3, apron: '#c98a2b', shirt: '#d9c3a0' },
  driver: { name: 'Petugas drive-thru', desc: 'Melayani pengendara di jendela drive-thru.', reqLevel: 4, max: 3, needs: 'drive', apron: '#c2554d', shirt: '#f0e0d0' },
}
export const ROLE_ORDER: StaffRole[] = ['cashier', 'barista', 'baker', 'cleaner', 'stocker', 'driver']
export const MAX_STAFF_LEVEL = 5
export const BASE_WAGE = 50000
export const WAGE_STEP = 30000
export const REFRESH_COST = 20000

export const wageForLevel = (level: number): number => BASE_WAGE + WAGE_STEP * (level - 1)
export const wageOf = (s: { level: number }): number => wageForLevel(s.level)
export const hireFee = (level: number): number => wageForLevel(level) * 2
export const trainCost = (s: Staff): number => 120000 * s.level
export const totalWages = (staff: Staff[]): number => staff.reduce((a, s) => a + wageOf(s), 0)
export const staffCap = (room: number): number => 6 + 4 * room
/** Rating kerja 1-5: bakat dasar + 0,6 per level pelatihan. */
export const ratingOf = (s: { skill?: number; level: number }): number => Math.min(5, (s.skill ?? 2) + 0.6 * (s.level - 1))
/** Kecepatan kerja: dari rating dan energi. Pemain = 1.0 */
export const staffSpeed = (s: Staff): number => (0.4 + 0.2 * ratingOf(s)) * (0.6 + 0.4 * (s.energy / 100))

const NAMES = ['Rani', 'Dimas', 'Citra', 'Galih', 'Nadia', 'Yoga', 'Intan', 'Reza', 'Mira', 'Tono', 'Laras', 'Bagas', 'Sinta', 'Arif', 'Dian', 'Fikri', 'Ayu', 'Hadi', 'Lia', 'Putra']
const SKIN = ['#f2c9a0', '#e0ac80', '#c68b5e', '#8d5a3b']
const HAIR = ['#2b2b2b', '#3b2a20', '#6b4423', '#1a1a1a']
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
let candSeq = 0

function makeCandidate(role: StaffRole): Candidate {
  const r = Math.random()
  const level = r < 0.6 ? 1 : r < 0.9 ? 2 : 3
  const info = ROLES[role]
  const look: Look = { skin: pick(SKIN), hair: pick(HAIR), shirt: info.shirt, pants: '#3b2a20', hairStyle: Math.floor(Math.random() * 3), accessory: 0 }
  return { id: ++candSeq, role, name: pick(NAMES), skill: Math.round((1 + Math.random() * 2.2) * 10) / 10, level, look }
}

/** Buat 3 kandidat baru per peran (otomatis tiap hari baru). */
export function refreshCandidates(): void {
  const list: Candidate[] = []
  for (const role of ROLE_ORDER) for (let i = 0; i < 3; i++) list.push(makeCandidate(role))
  useGameStore.setState({ candidates: list })
}

/** Cari kandidat baru untuk satu peran (biaya kecil). */
export function refreshRole(role: StaffRole): boolean {
  if (!spendMoney(REFRESH_COST, 'staff', `Cari kandidat ${ROLES[role].name}`)) return false
  useGameStore.setState((s) => ({
    candidates: [...s.candidates.filter((c) => c.role !== role), ...[0, 1, 2].map(() => makeCandidate(role))],
  }))
  return true
}

export function hireCandidate(candidateId: number): boolean {
  const st = useGameStore.getState()
  const cand = st.candidates.find((c) => c.id === candidateId)
  if (!cand) return false
  const info = ROLES[cand.role]
  if (st.level < info.reqLevel) {
    st.toast(`Butuh level kedai ${info.reqLevel}`, 'warn')
    return false
  }
  if (info.needs === 'kitchen' && st.upgrades.kitchen < 1) {
    st.toast('Pasang etalase dan oven dulu di menu Upgrade', 'warn')
    return false
  }
  if (info.needs === 'drive' && st.upgrades.drive < 1) {
    st.toast('Pasang drive-thru dulu di menu Upgrade', 'warn')
    return false
  }
  if (st.staff.filter((s) => s.role === cand.role).length >= info.max) {
    st.toast(`${info.name} sudah mencapai batas ${info.max} orang`, 'warn')
    return false
  }
  if (st.staff.length >= staffCap(st.upgrades.room)) {
    st.toast(`Kedai hanya muat ${staffCap(st.upgrades.room)} karyawan. Perbesar kedai untuk menambah.`, 'warn')
    return false
  }
  if (!spendMoney(hireFee(cand.level), 'staff', `Rekrut ${info.name} ${cand.name}`)) return false
  const id = st.staffSeq + 1
  useGameStore.setState((s) => ({
    staff: [...s.staff, { id, role: cand.role, name: cand.name, level: cand.level, skill: cand.skill, energy: 100, look: cand.look, hiredDay: s.day }],
    staffSeq: id,
    candidates: s.candidates.filter((c) => c.id !== candidateId),
  }))
  st.toast(`${cand.name} bergabung sebagai ${info.name}`, 'success')
  sfx('levelup')
  return true
}

export function trainStaff(id: number): boolean {
  const st = useGameStore.getState()
  const s = st.staff.find((x) => x.id === id)
  if (!s || s.level >= MAX_STAFF_LEVEL) return false
  if (!spendMoney(trainCost(s), 'staff', `Pelatihan ${s.name}`)) return false
  useGameStore.setState((cur) => ({ staff: cur.staff.map((x) => (x.id === id ? { ...x, level: x.level + 1 } : x)) }))
  st.toast(`${s.name} naik ke level ${s.level + 1} (gaji +Rp${WAGE_STEP.toLocaleString('id-ID')}/hari)`, 'success')
  sfx('levelup')
  return true
}

export function fireStaff(id: number): void {
  const st = useGameStore.getState()
  const s = st.staff.find((x) => x.id === id)
  if (!s) return
  useGameStore.setState((cur) => ({ staff: cur.staff.filter((x) => x.id !== id) }))
  releaseHook(id)
  st.toast(`${s.name} diberhentikan`, 'info')
}

// pembersih timer kerja (diisi oleh staffAI agar tidak ada import melingkar)
let releaseHook: (id: number) => void = () => {}
export const setReleaseHook = (fn: (id: number) => void): void => { releaseHook = fn }

/** Bayar gaji akhir hari. Karyawan yang tidak terbayar berhenti. Energi dipulihkan. Mengembalikan total gaji dibayar. */
export function payWages(): number {
  const st = useGameStore.getState()
  if (st.staff.length === 0) return 0
  let money = st.money
  let paid = 0
  const keep: Staff[] = []
  const quit: string[] = []
  for (const s of st.staff) {
    const w = wageOf(s)
    if (money >= w) {
      money -= w
      paid += w
      keep.push({ ...s, energy: 100 })
    } else {
      quit.push(s.name)
    }
  }
  useGameStore.setState((cur) => ({
    money, staff: keep, stats: { ...cur.stats, staffCost: cur.stats.staffCost + paid },
  }))
  if (paid > 0) addTransaction({ type: 'staff', label: `Gaji harian (${keep.length} karyawan)`, amount: -paid })
  if (quit.length) st.toast(`${quit.join(', ')} berhenti karena gaji tidak terbayar`, 'warn')
  return paid
}
