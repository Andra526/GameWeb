import {
  CalendarDays, Clock, CloudRain, Coins, DoorClosed, DoorOpen, Moon, Package, Palette, Pause, ShoppingCart,
  Sparkles, Star, Store, Sun, Sunset, Target, TrendingUp, BarChart3, Users,
} from 'lucide-react'
import { useGameStore } from '../../store/gameStore'
import { dailyTarget, getRating, xpNeeded } from '../../systems/Economy/economy'
import { dayName, holidayName, phaseName } from '../../systems/Environment/calendar'
import { cleanShop, toggleShop } from '../../systems/Order/shop'
import { getLocation, siteLabel } from '../../systems/Business/locations'
import { formatClock, formatRupiah, hourOf } from '../../utils/format'
import { ProgressBar } from './Bits'
import BrandLogo from './BrandLogo'
import OrdersPanel from './OrdersPanel'
import StockBar from './StockBar'

const pill = 'flex items-center gap-2 rounded-2xl bg-cream/95 px-3 py-2 text-sm font-bold text-espresso shadow-lg'
const iconBtn = 'pointer-events-auto flex items-center gap-1.5 rounded-2xl bg-cream/95 px-3 py-2 text-sm font-bold text-espresso shadow-lg transition hover:scale-105 hover:bg-sage'

export default function HUD() {
  const money = useGameStore((s) => s.money)
  const level = useGameStore((s) => s.level)
  const xp = useGameStore((s) => s.xp)
  const day = useGameStore((s) => s.day)
  const clock = useGameStore((s) => s.clock)
  const ratings = useGameStore((s) => s.ratings)
  const dayRevenue = useGameStore((s) => s.stats.dayRevenue)
  const open = useGameStore((s) => s.openModal)
  const shopOpen = useGameStore((s) => s.shopOpen)
  const brand = useGameStore((s) => s.brand)
  const siteLoc = useGameStore((s) => s.sites.find((x) => x.id === s.activeSiteId)?.locationId ?? 'pusat')
  const weather = useGameStore((s) => s.weather)
  const cleanliness = useGameStore((s) => s.cleanliness)
  const editMoving = useGameStore((s) => s.editMoving)
  const rating = getRating(ratings)
  const target = dailyTarget(level, day)
  const phase = phaseName(hourOf(clock))
  const holiday = holidayName(day)
  const PhaseIcon = weather === 'rain' ? CloudRain : phase === 'Malam' ? Moon : phase === 'Sore' ? Sunset : Sun

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div className="absolute left-4 top-4 flex max-w-[48vw] flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <button className={`${pill} pointer-events-auto`} style={{ borderLeft: `6px solid ${brand.color}` }} onClick={() => open('business')} title="Buka menu Bisnis untuk pindah lokasi">
            <BrandLogo logo={brand.logo} size={18} />{siteLabel(brand.name, getLocation(siteLoc))}
          </button>
          <div className={pill}><Coins size={18} className="text-mocha" />{formatRupiah(money)}</div>
          <div className={pill}>
            <CalendarDays size={18} className="text-mocha" />Hari {day} - {dayName(day)}
            {holiday && <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-extrabold">LIBUR</span>}
          </div>
          <div className={pill}><Clock size={18} className="text-mocha" />{formatClock(clock)}</div>
          <div className={pill}><PhaseIcon size={18} className="text-mocha" />{phase}{weather === 'rain' ? ' - Hujan' : ' - Cerah'}</div>
          <div className={pill}><Star size={18} className="fill-amber-400 text-amber-500" />{rating > 0 ? rating.toFixed(1) : 'Baru'}</div>
          <div className={`flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-extrabold shadow-lg ${shopOpen ? 'bg-sage text-espresso' : 'bg-red-600 text-white'}`}>
            {shopOpen ? <DoorOpen size={18} /> : <DoorClosed size={18} />}{shopOpen ? 'BUKA' : 'TUTUP'}
          </div>
        </div>
        <div className="w-72 rounded-2xl bg-cream/95 p-2.5 shadow-lg">
          <div className="mb-1 flex justify-between text-xs font-bold text-espresso"><span>Level kedai {level}</span><span>{xp}/{xpNeeded(level)} XP</span></div>
          <ProgressBar value={xp / xpNeeded(level)} color="bg-mocha" />
          <div className="mb-1 mt-2 flex items-center justify-between text-xs font-bold text-espresso">
            <span className="flex items-center gap-1"><Target size={13} />Target harian</span>
            <span>{formatRupiah(dayRevenue)} / {formatRupiah(target)}</span>
          </div>
          <ProgressBar value={dayRevenue / target} />
          <div className="mb-1 mt-2 flex items-center justify-between text-xs font-bold text-espresso"><span className="flex items-center gap-1"><Sparkles size={13} />Kebersihan</span><span>{Math.round(cleanliness)}%</span></div>
          <ProgressBar value={cleanliness / 100} color={cleanliness > 60 ? 'bg-sage' : cleanliness > 30 ? 'bg-amber-400' : 'bg-red-500'} />
        </div>
      </div>

      <div className="absolute right-4 top-4 flex max-w-[46vw] flex-wrap justify-end gap-2">
        <button className={iconBtn} onClick={toggleShop}>{shopOpen ? <DoorClosed size={16} /> : <DoorOpen size={16} />}{shopOpen ? 'Tutup warung (O)' : 'Buka warung (O)'}</button>
        {!shopOpen && <button className={iconBtn} onClick={() => open('supplier')}><ShoppingCart size={16} />Belanja (B)</button>}
        <button className={iconBtn} onClick={() => open('inventory')}><Package size={16} />Inventaris (I)</button>
        <button className={iconBtn} onClick={() => open('upgrade')}><TrendingUp size={16} />Upgrade (U)</button>
        <button className={iconBtn} onClick={() => open('custom')}><Palette size={16} />Dekor (C)</button>
        <button className={iconBtn} onClick={() => open('business')}><Store size={16} />Bisnis (N)</button>
        <button className={iconBtn} onClick={cleanShop}><Sparkles size={16} />Bersihkan (F)</button>
        <button className={iconBtn} onClick={() => open('staff')}><Users size={16} />Karyawan (H)</button>
        <button className={iconBtn} onClick={() => open('report')}><BarChart3 size={16} />Laporan (R)</button>
        <button className={iconBtn} onClick={() => open('pause')}><Pause size={16} />Jeda</button>
      </div>

      <OrdersPanel />
      {!shopOpen && (
        <div className="absolute inset-x-0 bottom-28 flex justify-center">
          <div className="rounded-2xl bg-red-600/95 px-4 py-2 text-sm font-bold text-white shadow-xl">Warung tutup. Belanja stok (B) dan beli perabot (U atau C) dari mana saja. Tekan O untuk membuka lagi.</div>
        </div>
      )}
      {editMoving && (
        <div className="absolute inset-x-0 top-28 flex justify-center">
          <div className="rounded-2xl bg-espresso/90 px-4 py-2 text-sm font-bold text-cream shadow-xl">Klik lantai untuk menaruh perabot (hijau = valid). Esc untuk batal.</div>
        </div>
      )}
      <StockBar />
      <div className="absolute bottom-3 right-4 rounded-xl bg-espresso/70 px-3 py-1.5 text-xs font-semibold text-cream">
        WASD/Panah gerak - Shift lari - E interaksi - Z/X putar kamera - Scroll zoom
      </div>
    </div>
  )
}
