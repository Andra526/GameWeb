import { useState } from 'react'
import { Lock, Palette } from 'lucide-react'
import Modal from '../Modal'
import { Btn } from '../Bits'
import { useGameStore } from '../../../store/gameStore'
import { TABLE_CAP } from '../../../systems/Economy/upgrades'
import {
  FLOORS, FLOOR_COST, TABLE_COLORS, TABLE_COLOR_COST, WALLS, WALL_COST,
} from '../../../systems/Customize/palettes'
import {
  buyDecor, buyTable, changeTableKind, rotateSelected, selectItem, sellSelected, setFloor, setTableColor, setWall, tablePrice,
} from '../../../systems/Customize/customize'
import { DECOR_INFO, DECOR_ORDER, TABLE_INFO, findItem } from '../../../game/World/layout'
import type { TableKind } from '../../../store/types'
import { formatRupiah } from '../../../utils/format'

type Tab = 'warna' | 'meja' | 'dekor' | 'tata'
const KINDS: TableKind[] = ['round', 'square', 'long']

export default function CustomizeModal() {
  const s = useGameStore()
  const [tab, setTab] = useState<Tab>('warna')
  const item = s.editSel ? findItem(s.layout, s.editSel) : null
  const count = s.layout.tables.length
  const cap = TABLE_CAP[s.upgrades.room]
  const tabBtn = (t: Tab, label: string) => (
    <button onClick={() => setTab(t)} className={`rounded-lg px-2.5 py-1 text-xs font-bold ${tab === t ? 'bg-espresso text-cream' : 'bg-foam text-espresso'}`}>{label}</button>
  )
  const swatch = (selected: boolean, color: string, label: string, cost: number, onClick: () => void, color2?: string) => (
    <button key={label} onClick={onClick} disabled={!selected && s.money < cost}
      className={`flex items-center gap-2 rounded-xl bg-foam p-2 text-left text-xs font-bold ring-2 transition disabled:opacity-40 ${selected ? 'ring-sagedark' : 'ring-espresso/10 hover:ring-espresso/30'}`}>
      <span className="h-7 w-7 shrink-0 rounded-md ring-1 ring-espresso/20" style={{ background: color2 ? `linear-gradient(135deg, ${color} 50%, ${color2} 50%)` : color }} />
      <span>{label}{selected ? ' (dipakai)' : ''}</span>
    </button>
  )

  return (
    <Modal title="Dekor Kedai" icon={<Palette size={20} />} onClose={s.closeModal} side>
      <div className="mb-3 flex flex-wrap gap-1.5">{tabBtn('warna', 'Warna')}{tabBtn('meja', 'Meja')}{tabBtn('dekor', 'Dekorasi')}{tabBtn('tata', 'Tata letak')}</div>
      <div className="mb-3 rounded-xl bg-sage/40 px-3 py-1.5 text-xs font-bold">Saldo {formatRupiah(s.money)}</div>

      {tab === 'warna' && (
        <div className="flex flex-col gap-3">
          <div>
            <h3 className="mb-1 text-sm font-extrabold text-mocha">Dinding ({formatRupiah(WALL_COST)})</h3>
            <div className="grid grid-cols-2 gap-1.5">{WALLS.map((w) => swatch(s.style.wall === w.id, w.color, w.name, WALL_COST, () => setWall(w.id)))}</div>
          </div>
          <div>
            <h3 className="mb-1 text-sm font-extrabold text-mocha">Lantai ({formatRupiah(FLOOR_COST)})</h3>
            <div className="grid grid-cols-2 gap-1.5">{FLOORS.map((f) => swatch(s.style.floor === f.id, f.a, f.name, FLOOR_COST, () => setFloor(f.id), f.b))}</div>
          </div>
          <div>
            <h3 className="mb-1 text-sm font-extrabold text-mocha">Warna meja ({formatRupiah(TABLE_COLOR_COST)})</h3>
            <div className="grid grid-cols-2 gap-1.5">{TABLE_COLORS.map((c) => swatch(s.style.tableColor === c.id, c.color, c.name, TABLE_COLOR_COST, () => setTableColor(c.id)))}</div>
          </div>
        </div>
      )}

      {tab === 'meja' && (
        <div className="flex flex-col gap-2">
          <div className="text-xs font-bold text-mocha">Meja {count}/{cap}{count >= cap ? ' (perbesar kedai untuk menambah)' : ''}</div>
          {KINDS.map((k) => {
            const info = TABLE_INFO[k]
            const price = tablePrice(count) + info.price
            return (
              <div key={k} className="rounded-2xl bg-foam p-3 ring-1 ring-espresso/10">
                <div className="flex justify-between font-extrabold"><span>{info.name}</span><span>{info.seats} kursi</span></div>
                <div className="text-xs font-semibold text-espresso/80">{info.desc}</div>
                <Btn variant="sage" className="mt-2 w-full" disabled={count >= cap || s.money < price} onClick={() => { buyTable(k); setTab('tata') }}>Beli {formatRupiah(price)}</Btn>
              </div>
            )
          })}
        </div>
      )}

      {tab === 'dekor' && (
        <div className="flex flex-col gap-2">
          {DECOR_ORDER.map((t) => {
            const info = DECOR_INFO[t]
            const locked = s.level < info.reqLevel
            return (
              <div key={t} className="rounded-2xl bg-foam p-3 ring-1 ring-espresso/10">
                <div className="font-extrabold">{info.name}</div>
                <div className="text-xs font-semibold text-espresso/80">{info.desc} Pelanggan +4% sabar dan +5% sering datang (maks 6 dekorasi).</div>
                {locked ? (
                  <div className="mt-2 flex items-center gap-1 text-xs font-bold text-mocha"><Lock size={13} />Level {info.reqLevel}</div>
                ) : (
                  <Btn variant="sage" className="mt-2 w-full" disabled={s.money < info.price} onClick={() => { buyDecor(t); setTab('tata') }}>Beli {formatRupiah(info.price)}</Btn>
                )}
              </div>
            )
          })}
        </div>
      )}

      {tab === 'tata' && (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-espresso/80">Pilih perabot, tekan Pindahkan, lalu klik lantai. Kotak hijau = posisi valid. Lorong antrean dan area kasir tidak bisa dipakai.</p>
          <div>
            <h3 className="mb-1 text-sm font-extrabold text-mocha">Meja</h3>
            <div className="flex flex-wrap gap-1.5">
              {s.layout.tables.map((t, i) => (
                <button key={t.id} onClick={() => selectItem({ kind: 'table', id: t.id })}
                  className={`rounded-lg px-2 py-1 text-xs font-bold ring-2 ${s.editSel?.kind === 'table' && s.editSel.id === t.id ? 'bg-sage ring-sagedark' : 'bg-foam ring-espresso/10'}`}>
                  Meja {i + 1} ({TABLE_INFO[t.kind].name.replace('Meja ', '')})
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-1 text-sm font-extrabold text-mocha">Dekorasi</h3>
            <div className="flex flex-wrap gap-1.5">
              {s.layout.decor.length === 0 && <span className="text-xs font-semibold text-mocha">Belum ada dekorasi.</span>}
              {s.layout.decor.map((d) => (
                <button key={d.id} onClick={() => selectItem({ kind: 'decor', id: d.id })}
                  className={`rounded-lg px-2 py-1 text-xs font-bold ring-2 ${s.editSel?.kind === 'decor' && s.editSel.id === d.id ? 'bg-sage ring-sagedark' : 'bg-foam ring-espresso/10'}`}>
                  {DECOR_INFO[d.type].name}
                </button>
              ))}
            </div>
          </div>
          {item ? (
            <div className="rounded-2xl bg-foam p-3 ring-1 ring-espresso/10">
              <div className="mb-2 text-sm font-extrabold">{item.kind === 'table' ? TABLE_INFO[item.t.kind].name : DECOR_INFO[item.d.type].name}</div>
              <div className="grid grid-cols-2 gap-2">
                <Btn variant="sage" onClick={() => { useGameStore.setState({ editMoving: true }); s.toast('Klik lantai untuk menaruh. Esc untuk batal.', 'info') }}>Pindahkan</Btn>
                <Btn variant="ghost" disabled={item.kind === 'decor' && DECOR_INFO[item.d.type].wall} onClick={() => rotateSelected()}>Putar 90°</Btn>
                <Btn variant="ghost" className="col-span-2" onClick={() => sellSelected()}>Jual (50%)</Btn>
              </div>
              {item.kind === 'table' && (
                <div className="mt-3">
                  <div className="mb-1 text-xs font-bold text-mocha">Ganti jenis meja</div>
                  <div className="flex flex-wrap gap-1.5">
                    {KINDS.map((k) => {
                      const diff = Math.max(0, TABLE_INFO[k].price - TABLE_INFO[item.t.kind].price)
                      return (
                        <Btn key={k} variant={k === item.t.kind ? 'sage' : 'ghost'} disabled={k === item.t.kind || s.money < diff} onClick={() => changeTableKind(k)}>
                          {TABLE_INFO[k].name.replace('Meja ', '')}{diff > 0 ? ` +${formatRupiah(diff)}` : ''}
                        </Btn>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-foam p-3 text-xs font-semibold text-mocha">Pilih meja atau dekorasi di atas.</div>
          )}
        </div>
      )}
    </Modal>
  )
}
