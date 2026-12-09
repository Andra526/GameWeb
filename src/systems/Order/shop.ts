import { useGameStore } from '../../store/gameStore'
import { getEffects } from '../Economy/upgrades'
import { sfx } from '../Audio/audio'
import { commit, sendOut, sim } from './simState'

/**
 * Buka / tutup warung.
 * Tutup: pelanggan baru berhenti datang; pelanggan yang belum pesanannya diterima pulang (tanpa penalti rating).
 * Pesanan yang sudah diterima tetap dilayani sampai selesai.
 */
export function setShopOpen(open: boolean): void {
  const st = useGameStore.getState()
  if (st.shopOpen === open) return
  useGameStore.setState({ shopOpen: open })
  if (!open) {
    const zMax = getEffects(st.upgrades).room.zMax
    let n = 0
    for (const c of sim.list) {
      if ((c.phase === 'enter' || c.phase === 'queued') && (c.orderStatus === 'none' || c.orderStatus === 'waiting')) {
        const outside = c.z > zMax + 0.2
        c.orderStatus = 'none'
        sendOut(c, zMax)
        if (outside && !c.drive) c.path = [{ x: c.id % 2 ? 5 : -5, z: zMax + 8 }]
        n++
      }
    }
    commit()
    st.toast(
      n > 0
        ? 'Warung tutup. Pelanggan yang antre pulang. Belanja stok (B) dan upgrade (U) bisa dari mana saja.'
        : 'Warung tutup. Belanja stok (B) dan upgrade (U) bisa dari mana saja.',
      'info',
    )
  } else {
    sim.spawnTimer = Math.min(sim.spawnTimer, 1.5)
    st.toast('Warung buka! Selamat melayani.', 'success')
  }
  sfx('bell')
  useGameStore.getState().save(true)
}

export const toggleShop = (): void => setShopOpen(!useGameStore.getState().shopOpen)

/** Membersihkan kedai sendiri (tombol F). Karyawan OB melakukannya otomatis. */
export function cleanShop(): void {
  const st = useGameStore.getState()
  if (st.screen !== 'playing') return
  if (sim.cleanCooldown > 0) {
    st.toast('Tunggu sebentar sebelum membersihkan lagi', 'info')
    return
  }
  if (st.cleanliness >= 98) {
    st.toast('Kedai sudah bersih', 'info')
    return
  }
  sim.cleanCooldown = 3
  useGameStore.setState((s) => ({ cleanliness: Math.min(100, s.cleanliness + 15) }))
  sfx('click')
}
