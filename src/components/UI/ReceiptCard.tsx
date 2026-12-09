import { useGameStore } from '../../store/gameStore'
import { formatRupiah } from '../../utils/format'

export default function ReceiptCard() {
  const r = useGameStore((s) => s.receipt)
  if (!r) return null
  return (
    <div className="animate-pop pointer-events-none absolute bottom-14 right-4 z-20 w-64 rounded-lg bg-foam p-3 font-mono text-xs text-espresso shadow-xl ring-1 ring-espresso/20">
      <div className="text-center font-extrabold">STRUK #{r.id}</div>
      <div className="text-center text-[11px]">Hari {r.day} - {r.time}</div>
      <div className="my-2 border-t border-dashed border-espresso/40" />
      <div className="flex justify-between"><span>{r.item}</span><span>{formatRupiah(r.price)}</span></div>
      {r.tip > 0 && <div className="flex justify-between"><span>Tip</span><span>{formatRupiah(r.tip)}</span></div>}
      {r.fee > 0 && <div className="flex justify-between"><span>Admin digital</span><span>-{formatRupiah(r.fee)}</span></div>}
      <div className="flex justify-between"><span>Biaya bahan</span><span>-{formatRupiah(r.cost)}</span></div>
      <div className="my-2 border-t border-dashed border-espresso/40" />
      <div className="flex justify-between font-extrabold"><span>Untung</span><span>{formatRupiah(r.profit)}</span></div>
      <div className="mt-1 text-center text-[11px]">{r.customer} - {r.method === 'cash' ? 'Tunai' : 'Digital'}</div>
    </div>
  )
}
