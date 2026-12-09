import { Lock, TrendingUp } from 'lucide-react'
import Modal from '../Modal'
import { Btn } from '../Bits'
import { useGameStore } from '../../../store/gameStore'
import { getEffects, getOffers } from '../../../systems/Economy/upgrades'
import { purchaseUpgrade } from '../../../systems/Economy/economy'
import { formatRupiah } from '../../../utils/format'

export default function UpgradeModal() {
  const money = useGameStore((s) => s.money)
  const level = useGameStore((s) => s.level)
  const up = useGameStore((s) => s.upgrades)
  const close = useGameStore((s) => s.closeModal)
  const offers = getOffers(up)
  const eff = getEffects(up)
  const groups = Array.from(new Set(offers.map((o) => o.group)))
  return (
    <Modal title="Upgrade Kedai" icon={<TrendingUp size={20} />} onClose={close} wide>
      <div className="mb-3 grid grid-cols-2 gap-2 text-xs font-bold sm:grid-cols-4">
        <div className="rounded-xl bg-sage/40 p-2">Saldo {formatRupiah(money)}</div>
        <div className="rounded-xl bg-sage/40 p-2">Seduh x{eff.brewSpeed.toFixed(2)}</div>
        <div className="rounded-xl bg-sage/40 p-2">Meja {up.tables} - Maks pelanggan {eff.maxCustomers}</div>
        <div className="rounded-xl bg-sage/40 p-2">Pelanggan +{Math.round((eff.spawnMult - 1) * 100)}% - Sabar +{Math.round((eff.patienceMult - 1) * 100)}%</div>
      </div>
      <p className="mb-3 text-xs font-semibold text-espresso/80">Meja, kursi, dan dekorasi ada di menu Dekor (tombol C). Cabang baru ada di menu Bisnis (tombol N).</p>
      {groups.map((g) => (
        <div key={g} className="mb-4">
          <h3 className="mb-2 font-extrabold text-mocha">{g}</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {offers.filter((o) => o.group === g).map((o) => {
              const locked = level < o.reqLevel
              return (
                <div key={o.key} className={`flex flex-col justify-between rounded-2xl bg-foam p-3 ring-1 ring-espresso/10 ${o.maxed ? 'opacity-60' : ''}`}>
                  <div>
                    <div className="font-extrabold">{o.name}</div>
                    <div className="text-xs font-semibold text-espresso/80">{o.desc}</div>
                    {o.blocked && !o.maxed && <div className="mt-1 text-xs font-bold text-amber-700">{o.blocked}</div>}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold">{o.maxed ? 'Terpasang' : formatRupiah(o.price)}</span>
                    {o.maxed ? null : locked ? (
                      <span className="flex items-center gap-1 text-xs font-bold text-mocha"><Lock size={13} />Level {o.reqLevel}</span>
                    ) : (
                      <Btn variant="sage" disabled={money < o.price || !!o.blocked} onClick={() => purchaseUpgrade(o.key)}>Beli</Btn>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </Modal>
  )
}
