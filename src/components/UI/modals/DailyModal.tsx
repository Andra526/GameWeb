import { CalendarDays } from 'lucide-react'
import Modal from '../Modal'
import { Btn, Stat } from '../Bits'
import { useGameStore } from '../../../store/gameStore'
import { formatRupiah } from '../../../utils/format'

export default function DailyModal() {
  const r = useGameStore((s) => s.dailyReport)
  const close = useGameStore((s) => s.closeModal)
  if (!r) return null
  return (
    <Modal title={`Laporan hari ${r.day}`} icon={<CalendarDays size={20} />} onClose={close}>
      <div className={`mb-3 rounded-2xl p-3 text-center font-extrabold ${r.met ? 'bg-sage/50' : 'bg-amber-200'}`}>
        {r.met ? `Target tercapai! Bonus ${formatRupiah(r.bonus)}` : 'Target belum tercapai. Besok coba lagi!'}
      </div>
      <div className="mb-4 grid grid-cols-2 gap-2">
        <Stat label="Pendapatan" value={formatRupiah(r.revenue)} />
        <Stat label="Target" value={formatRupiah(r.target)} />
        <Stat label="Untung kotor" value={formatRupiah(r.profit)} />
        <Stat label="Terjual / kecewa" value={`${r.sold} / ${r.lost}`} />
        <Stat label="Gaji karyawan" value={formatRupiah(r.wages)} />
        <Stat label="Untung setelah gaji" value={formatRupiah(r.profit - r.wages)} />
        {r.branchNet !== 0 && <Stat label="Laba bersih cabang" value={formatRupiah(r.branchNet)} />}
      </div>
      <Btn className="w-full" onClick={close}>Mulai hari berikutnya</Btn>
    </Modal>
  )
}
