import { useGameStore } from '../../store/gameStore'
import type { StationId } from '../../store/types'

const TEXT: Record<StationId, string> = {
  cashier: 'Kasir: terima pesanan dan terima pembayaran',
  machine: 'Mesin kopi: buat minuman',
  shelf: 'Rak bahan: cek stok',
  supplier: 'Toko pemasok: beli bahan baku',
  door: '',
  kitchen: 'Dapur: buat roti dan makanan',
  drive: 'Jendela drive-thru: layani pengendara',
}

export default function Prompt() {
  const near = useGameStore((s) => s.nearStation)
  const modal = useGameStore((s) => s.modal)
  const shopOpen = useGameStore((s) => s.shopOpen)
  if (!near || modal) return null
  const text = near === 'door' ? (shopOpen ? 'Pintu: TUTUP warung' : 'Pintu: BUKA warung') : TEXT[near]
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-16 z-10 flex justify-center">
      <div className="animate-pop flex items-center gap-3 rounded-2xl bg-espresso/90 px-4 py-2.5 text-sm font-bold text-cream shadow-xl">
        <kbd className="rounded-lg bg-cream px-2.5 py-1 text-base font-extrabold text-espresso">E</kbd>
        {text}
      </div>
    </div>
  )
}
