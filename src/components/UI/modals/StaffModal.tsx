import { useEffect, useState } from 'react'
import { Lock, RefreshCw, Users } from 'lucide-react'
import Modal from '../Modal'
import { Btn, ProgressBar } from '../Bits'
import { useGameStore } from '../../../store/gameStore'
import type { StaffRole } from '../../../store/types'
import {
  BASE_WAGE, MAX_STAFF_LEVEL, REFRESH_COST, ROLES, ROLE_ORDER, WAGE_STEP, fireStaff, hireCandidate, hireFee, ratingOf,
  refreshCandidates, refreshRole, staffCap, staffSpeed, totalWages, trainCost, trainStaff, wageForLevel, wageOf,
} from '../../../systems/Staff/staff'
import { formatRupiah } from '../../../utils/format'

function Stars({ v }: { v: number }) {
  const n = Math.round(v)
  return (
    <span className="whitespace-nowrap font-extrabold text-amber-600">
      {'★'.repeat(n)}{'☆'.repeat(5 - n)} <span className="text-espresso">{v.toFixed(1)}</span>
    </span>
  )
}

export default function StaffModal() {
  const staff = useGameStore((s) => s.staff)
  const candidates = useGameStore((s) => s.candidates)
  const money = useGameStore((s) => s.money)
  const level = useGameStore((s) => s.level)
  const up = useGameStore((s) => s.upgrades)
  const close = useGameStore((s) => s.closeModal)
  const [role, setRole] = useState<StaffRole>('cashier')
  useEffect(() => { if (useGameStore.getState().candidates.length === 0) refreshCandidates() }, [])

  const cap = staffCap(up.room)
  const info = ROLES[role]
  const count = (r: StaffRole) => staff.filter((s) => s.role === r).length
  const lockReason = level < info.reqLevel ? `Butuh level kedai ${info.reqLevel}`
    : info.needs === 'kitchen' && up.kitchen < 1 ? 'Pasang etalase dan oven dulu (Upgrade)'
    : info.needs === 'drive' && up.drive < 1 ? 'Pasang drive-thru dulu (Upgrade)'
    : count(role) >= info.max ? `Batas ${info.max} orang untuk peran ini`
    : staff.length >= cap ? `Kedai penuh (${cap} karyawan). Perbesar kedai.`
    : ''
  const sorted = [...staff].sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role))
  const list = candidates.filter((c) => c.role === role)

  return (
    <Modal title="Karyawan" icon={<Users size={20} />} onClose={close} wide>
      <div className="mb-3 grid grid-cols-3 gap-2 text-xs font-bold">
        <div className="rounded-xl bg-sage/40 p-2">Saldo {formatRupiah(money)}</div>
        <div className="rounded-xl bg-sage/40 p-2">Karyawan {staff.length}/{cap}</div>
        <div className="rounded-xl bg-sage/40 p-2">Gaji {formatRupiah(totalWages(staff))}/hari</div>
      </div>
      <p className="mb-3 text-xs font-semibold text-espresso/80">
        Gaji mulai {formatRupiah(BASE_WAGE)}/hari dan naik {formatRupiah(WAGE_STEP)} tiap upgrade level. Rating kerja menentukan kecepatan. Kamu bisa mempekerjakan beberapa orang di tiap peran supaya pekerjaan tidak dipegang satu orang. Gaji dibayar otomatis di akhir hari; jika saldo kurang, karyawan yang tidak terbayar berhenti.
      </p>

      <h3 className="mb-2 font-extrabold text-mocha">Karyawan saya</h3>
      {sorted.length === 0 && <div className="mb-3 rounded-2xl bg-foam p-3 text-sm font-semibold text-mocha">Belum ada karyawan. Rekrut di bagian bawah.</div>}
      <div className="mb-4 grid gap-2 sm:grid-cols-2">
        {sorted.map((s) => (
          <div key={s.id} className="rounded-2xl bg-foam p-3 ring-1 ring-espresso/10">
            <div className="flex justify-between font-extrabold"><span>{s.name} - {ROLES[s.role].name}</span><span>Lv {s.level}</span></div>
            <div className="mt-1 flex justify-between text-xs font-semibold text-mocha">
              <Stars v={ratingOf(s)} /><span>Kecepatan x{staffSpeed(s).toFixed(2)}</span>
            </div>
            <div className="mt-1 text-xs font-semibold text-mocha">Gaji {formatRupiah(wageOf(s))}/hari</div>
            <div className="mt-2 flex items-center justify-between text-xs font-bold"><span>Energi</span><span>{Math.round(s.energy)}%</span></div>
            <ProgressBar value={s.energy / 100} color={s.energy > 50 ? 'bg-sage' : s.energy > 25 ? 'bg-amber-400' : 'bg-red-500'} />
            <div className="mt-3 flex gap-2">
              <Btn variant="sage" className="flex-1" disabled={s.level >= MAX_STAFF_LEVEL || money < trainCost(s)} onClick={() => trainStaff(s.id)}>
                {s.level >= MAX_STAFF_LEVEL ? 'Level maks' : `Latih ${formatRupiah(trainCost(s))} (gaji +${formatRupiah(WAGE_STEP)})`}
              </Btn>
              <Btn variant="ghost" onClick={() => { if (window.confirm(`Berhentikan ${s.name}?`)) fireStaff(s.id) }}>Pecat</Btn>
            </div>
          </div>
        ))}
      </div>

      <h3 className="mb-2 font-extrabold text-mocha">Rekrut karyawan</h3>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {ROLE_ORDER.map((r) => (
          <button key={r} onClick={() => setRole(r)}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold ${role === r ? 'bg-espresso text-cream' : 'bg-foam text-espresso'}`}>
            {ROLES[r].name} {count(r)}/{ROLES[r].max}
          </button>
        ))}
      </div>
      <div className="mb-2 rounded-xl bg-foam p-3 text-xs font-semibold ring-1 ring-espresso/10">
        <div className="font-extrabold">{info.name}</div>
        {info.desc}
        {lockReason && <div className="mt-1 flex items-center gap-1 font-bold text-amber-700"><Lock size={13} />{lockReason}</div>}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {list.map((c) => (
          <div key={c.id} className="flex flex-col justify-between rounded-2xl bg-foam p-3 ring-1 ring-espresso/10">
            <div>
              <div className="font-extrabold">{c.name}</div>
              <Stars v={Math.min(5, c.skill + 0.6 * (c.level - 1))} />
              <div className="mt-1 text-xs font-semibold text-mocha">Level {c.level}{c.level > 1 ? ' (berpengalaman)' : ''}</div>
              <div className="text-xs font-semibold text-mocha">Gaji {formatRupiah(wageForLevel(c.level))}/hari</div>
            </div>
            <Btn variant="sage" className="mt-2" disabled={!!lockReason || money < hireFee(c.level)} onClick={() => hireCandidate(c.id)}>
              Rekrut {formatRupiah(hireFee(c.level))}
            </Btn>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-end">
        <Btn variant="ghost" disabled={money < REFRESH_COST} onClick={() => refreshRole(role)}><RefreshCw size={14} />Cari kandidat baru ({formatRupiah(REFRESH_COST)})</Btn>
      </div>
    </Modal>
  )
}
