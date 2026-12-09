import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import { useGameStore } from '../../store/gameStore'
import { getStations } from '../World/layout'
import { playerState } from '../Player/input'
import type { StationId } from '../../store/types'

/** Deteksi stasiun terdekat (tombol E) dan tampilkan penanda cincin di lantai. */
export default function Interaction() {
  const near = useGameStore((s) => s.nearStation)
  const up = useGameStore((s) => s.upgrades)
  const ring = useRef<Mesh>(null)
  const stations = getStations(up.room, up.kitchen > 0, up.drive > 0)

  useFrame(({ clock }) => {
    let best: StationId | null = null
    let bestD = Infinity
    for (const s of stations) {
      if (Math.hypot(playerState.x - s.x, playerState.z - s.z) > s.r) continue
      const dm = Math.hypot(playerState.x - s.mx, playerState.z - s.mz)
      if (dm < bestD) { best = s.id; bestD = dm }
    }
    const st = useGameStore.getState()
    if (st.nearStation !== best && st.screen === 'playing') useGameStore.setState({ nearStation: best })
    // Tutup panel stasiun jika pemain menjauh (belanja jarak jauh saat tutup dikecualikan).
    const need: Record<string, StationId> = { cashier: 'cashier', machine: 'machine', supplier: 'supplier', kitchen: 'kitchen', drive: 'drive' }
    const remoteShopping = st.modal === 'supplier' && !st.shopOpen
    if (st.modal && need[st.modal] && need[st.modal] !== best && !remoteShopping) st.closeModal()
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 4) * 0.08)
  })

  const target = stations.find((s) => s.id === near)
  return (
    <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[target ? target.mx : 0, 0.04, target ? target.mz : 0]} visible={!!target}>
      <ringGeometry args={[0.55, 0.7, 28]} />
      <meshBasicMaterial color="#ffd27a" />
    </mesh>
  )
}
