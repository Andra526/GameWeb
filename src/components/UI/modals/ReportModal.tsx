import { useState } from 'react'
import { BarChart3, Check, Trophy } from 'lucide-react'
import Modal from '../Modal'
import { Stat } from '../Bits'
import { useGameStore } from '../../../store/gameStore'
import { ACHIEVEMENTS } from '../../../systems/Economy/achievements'
import { getRating } from '../../../systems/Economy/economy'
import { formatRupiah } from '../../../utils/format'

export default function ReportModal() {
  const s = useGameStore()
  const [tab, setTab] = useState<'sum' | 'hist' | 'ach'>('sum')
  const st = s.stats
  const expenses = st.spentIngredients + st.spentUpgrades + st.fees + st.staffCost
  const net = st.revenue - expenses
  const rating = getRating(s.ratings)
  const tabBtn = (t: 'sum' | 'hist' | 'ach', label: string) => (
    <button onClick={() => setTab(t)} className={`rounded-xl px-4 py-1.5 text-sm font-bold ${tab === t ? 'bg-espresso text-cream' : 'bg-foam text-espresso'}`}>{label}</button>
  )
  return (
    <Modal title="Laporan Keuangan" icon={<BarChart3 size={20} />} onClose={s.closeModal} wide>
      <div className="mb-3 flex gap-2">{tabBtn('sum', 'Ringkasan')}{tabBtn('hist', 'Riwayat transaksi')}{tabBtn('ach', 'Pencapaian')}</div>
      {tab === 'sum' && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Stat label="Saldo uang" value={formatRupiah(s.money)} />
          <Stat label="Total pendapatan" value={formatRupiah(st.revenue)} tone="text-sagedark" />
          <Stat label="Pengeluaran" value={formatRupiah(expenses)} tone="text-red-700" />
          <Stat label="Keuntungan bersih" value={formatRupiah(net)} tone={net >= 0 ? 'text-sagedark' : 'text-red-700'} />
          <Stat label="Biaya bahan baku (belanja)" value={formatRupiah(st.spentIngredients)} />
          <Stat label="Laba penjualan" value={formatRupiah(st.revenue - st.cogs - st.fees)} />
          <Stat label="Biaya karyawan (gaji, rekrut, latih)" value={formatRupiah(st.staffCost)} />
          <Stat label="Laba cabang (total)" value={formatRupiah(st.branchProfit)} />
          <Stat label="Minuman terjual" value={String(st.sold)} />
          <Stat label="Pelanggan kecewa" value={String(st.lost)} />
          <Stat label="Rating kepuasan" value={rating > 0 ? `${rating.toFixed(1)} / 5` : 'Belum ada'} />
        </div>
      )}
      {tab === 'hist' && (
        <div className="flex flex-col gap-1">
          {s.history.length === 0 && <div className="py-4 text-center text-sm font-semibold text-mocha">Belum ada transaksi.</div>}
          {s.history.slice(0, 120).map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-xl bg-foam px-3 py-2 text-sm ring-1 ring-espresso/10">
              <div><div className="font-bold">{t.label}</div><div className="text-xs font-semibold text-mocha">Hari {t.day} - {t.time}{t.method ? ` - ${t.method === 'cash' ? 'Tunai' : 'Digital'}` : ''}</div></div>
              <div className={`font-extrabold ${t.amount >= 0 ? 'text-sagedark' : 'text-red-700'}`}>{t.amount >= 0 ? '+' : ''}{formatRupiah(t.amount)}</div>
            </div>
          ))}
        </div>
      )}
      {tab === 'ach' && (
        <div className="grid gap-2 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a) => {
            const got = s.achievements.includes(a.id)
            return (
              <div key={a.id} className={`flex items-center gap-3 rounded-2xl bg-foam p-3 ring-1 ring-espresso/10 ${got ? '' : 'opacity-50'}`}>
                {got ? <Check className="text-sagedark" size={22} /> : <Trophy className="text-mocha" size={22} />}
                <div><div className="font-extrabold">{a.name}</div><div className="text-xs font-semibold">{a.desc}</div></div>
              </div>
            )
          })}
        </div>
      )}
    </Modal>
  )
}
