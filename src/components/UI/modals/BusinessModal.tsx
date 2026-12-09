import { useState } from 'react'
import { Store } from 'lucide-react'
import Modal from '../Modal'
import { Btn, ProgressBar } from '../Bits'
import BrandLogo from '../BrandLogo'
import { useGameStore } from '../../../store/gameStore'
import { BRAND_COLORS } from '../../../systems/Customize/palettes'
import { BRANCH_REQ, BUYABLE, LOGOS, MAX_BRANCHES, getLocation } from '../../../systems/Business/locations'
import {
  hasPendingOrders, openBranch, renameBrand, sellBranch, setBrandColor, setLogo, siteName, travelTo,
} from '../../../systems/Business/business'
import { formatRupiah } from '../../../utils/format'

export default function BusinessModal() {
  const brand = useGameStore((s) => s.brand)
  const sites = useGameStore((s) => s.sites)
  const activeSiteId = useGameStore((s) => s.activeSiteId)
  const staffHere = useGameStore((s) => s.staff.length)
  const money = useGameStore((s) => s.money)
  const level = useGameStore((s) => s.level)
  const close = useGameStore((s) => s.closeModal)
  const [tab, setTab] = useState<'brand' | 'sites'>('sites')
  const [name, setName] = useState(brand.name)
  const tabBtn = (t: 'brand' | 'sites', label: string) => (
    <button onClick={() => setTab(t)} className={`rounded-xl px-4 py-1.5 text-sm font-bold ${tab === t ? 'bg-espresso text-cream' : 'bg-foam text-espresso'}`}>{label}</button>
  )
  const branches = sites.length - 1
  const nextReq = branches < MAX_BRANCHES ? BRANCH_REQ[branches] : null
  const owned = new Set(sites.map((x) => x.locationId))

  const go = (id: number) => {
    if (hasPendingOrders() && !window.confirm('Ada pesanan yang sedang berjalan di lokasi ini. Pesanan itu akan dibatalkan jika kamu pindah. Lanjutkan?')) return
    travelTo(id)
  }

  return (
    <Modal title="Bisnis" icon={<Store size={20} />} onClose={close} wide>
      <div className="mb-3 flex gap-2">{tabBtn('sites', `Lokasi (${sites.length})`)}{tabBtn('brand', 'Merek kedai')}</div>

      {tab === 'brand' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-2xl p-4 text-white" style={{ background: brand.color }}>
            <BrandLogo logo={brand.logo} size={34} />
            <div className="text-2xl font-extrabold">{brand.name}</div>
          </div>
          <div>
            <h3 className="mb-1 font-extrabold text-mocha">Nama kedai</h3>
            <div className="flex gap-2">
              <input value={name} maxLength={24} onChange={(e) => setName(e.target.value)}
                className="flex-1 rounded-xl border-2 border-espresso/20 bg-foam px-3 py-2 font-bold outline-none focus:border-sagedark" />
              <Btn variant="sage" disabled={name.trim() === brand.name} onClick={() => renameBrand(name)}>Simpan</Btn>
            </div>
          </div>
          <div>
            <h3 className="mb-1 font-extrabold text-mocha">Logo</h3>
            <div className="flex flex-wrap gap-2">
              {LOGOS.map((l) => (
                <button key={l} onClick={() => setLogo(l)} aria-label={l}
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-foam ring-2 ${brand.logo === l ? 'ring-sagedark' : 'ring-espresso/10'}`}>
                  <BrandLogo logo={l} size={24} color={brand.color} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-1 font-extrabold text-mocha">Warna merek</h3>
            <div className="flex flex-wrap gap-2">
              {BRAND_COLORS.map((c) => (
                <button key={c} onClick={() => setBrandColor(c)} aria-label={c}
                  className={`h-10 w-10 rounded-full ring-2 ring-offset-2 ring-offset-cream ${brand.color === c ? 'ring-espresso' : 'ring-transparent'}`} style={{ background: c }} />
              ))}
            </div>
          </div>
          <p className="text-xs font-semibold text-espresso/70">Nama, logo, dan warna tampil di HUD dan papan nama di atas pintu semua kedaimu.</p>
        </div>
      )}

      {tab === 'sites' && (
        <div className="flex flex-col gap-4">
          <p className="text-xs font-semibold text-espresso/80">
            Setiap lokasi adalah kedai penuh yang bisa kamu kunjungi: jalan di dalamnya, melayani pelanggan, merekrut karyawan, membeli stok, upgrade, dan dekorasi di sana. Saldo, level, dan menu dipakai bersama. Saat kamu tidak ada di sebuah lokasi, kedai itu tetap beroperasi dengan karyawannya (butuh minimal 1 kasir dan 1 barista) dan hasilnya dihitung tiap akhir hari. Gaji, stok, dan dekorasi tiap lokasi terpisah.
          </p>
          {sites.map((site) => {
            const loc = getLocation(site.locationId)
            const active = site.id === activeSiteId
            const staffCount = active ? staffHere : site.data ? site.data.staff.length : 0
            return (
              <div key={site.id} className={`rounded-2xl p-3 ring-2 ${active ? 'bg-sage/40 ring-sagedark' : 'bg-foam ring-espresso/10'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold">
                  <span>{siteName(site, brand.name)}</span>
                  {active && <span className="rounded-full bg-sagedark px-2 py-0.5 text-xs text-white">Kamu di sini</span>}
                </div>
                <div className="mt-1 text-xs font-semibold text-mocha">{loc.desc} Karyawan: {staffCount}</div>
                {!loc.main && (
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs font-bold">
                    <div className="rounded-lg bg-cream p-2">Hasil harian terakhir<div className={site.lastProfit >= 0 ? 'text-sagedark' : 'text-red-700'}>{formatRupiah(site.lastProfit)}</div></div>
                    <div className="rounded-lg bg-cream p-2">Total pendapatan<div>{formatRupiah(site.totalRevenue)}</div></div>
                    <div className="rounded-lg bg-cream p-2">Total laba<div className={site.totalProfit >= 0 ? 'text-sagedark' : 'text-red-700'}>{formatRupiah(site.totalProfit)}</div></div>
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {!active && <Btn variant="sage" onClick={() => go(site.id)}>Kunjungi dan kelola</Btn>}
                  {!active && !loc.main && (
                    <Btn variant="ghost" onClick={() => { if (window.confirm(`Jual properti ${loc.name} (60% dari harga beli)?`)) sellBranch(site.id) }}>Jual properti</Btn>
                  )}
                </div>
              </div>
            )
          })}

          {branches < MAX_BRANCHES && (
            <div>
              <h3 className="mb-2 font-extrabold text-mocha">
                Buka cabang baru: pilih lokasi strategis {nextReq !== null && level < nextReq ? `(butuh level kedai ${nextReq})` : ''}
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {BUYABLE.filter((l) => !owned.has(l.id)).map((l) => (
                  <div key={l.id} className="flex flex-col justify-between rounded-2xl bg-foam p-3 ring-1 ring-espresso/10">
                    <div>
                      <div className="font-extrabold">{l.name}</div>
                      <div className="text-xs font-semibold text-espresso/80">{l.desc}</div>
                      <div className="mt-2 text-xs font-bold text-mocha">Keramaian</div>
                      <ProgressBar value={l.traffic / 1.6} />
                      <div className="mt-1 text-xs font-semibold">Hari kerja x{l.weekday} - Libur x{l.holiday} - Hujan x{l.rain}</div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold">{formatRupiah(l.price)}</span>
                      <Btn variant="sage" disabled={(nextReq !== null && level < nextReq) || money < l.price} onClick={() => {
                        const id = openBranch(l.id)
                        if (id && window.confirm('Cabang dibuka! Pergi ke sana sekarang?')) travelTo(id)
                      }}>Beli properti</Btn>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}
