import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { ROOMS } from '../../systems/Economy/upgrades'
import { moveSelected } from '../../systems/Customize/customize'
import { ZMIN, canPlace, findItem, footprint, snap, withPos } from './layout'
import type { Pt } from '../../store/types'

/** Mode dekor: bidang klik tak terlihat di lantai + bayangan penempatan (hijau = valid, merah = tidak). */
export default function EditLayer() {
  const modal = useGameStore((s) => s.modal)
  const sel = useGameStore((s) => s.editSel)
  const moving = useGameStore((s) => s.editMoving)
  const layout = useGameStore((s) => s.layout)
  const room = useGameStore((s) => s.upgrades.room)
  const [cursor, setCursor] = useState<Pt | null>(null)
  if (modal !== 'custom') return null

  const r = ROOMS[room]
  const item = sel ? findItem(layout, sel) : null
  const ghost = item && moving && cursor ? withPos(item, snap(cursor.x), snap(cursor.z)) : null
  const ok = ghost ? canPlace(room, layout, ghost) : false

  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, (r.zMax + ZMIN) / 2]}
        onPointerMove={(e) => { if (moving) setCursor({ x: e.point.x, z: e.point.z }) }}
        onClick={(e) => {
          if (!moving || !sel) return
          e.stopPropagation()
          if (moveSelected(snap(e.point.x), snap(e.point.z))) setCursor(null)
        }}
      >
        <planeGeometry args={[r.halfW * 2, r.zMax - ZMIN]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {item && !moving && footprint(item).map((b, i) => (
        <mesh key={i} position={[b.x, 0.5, b.z]}>
          <boxGeometry args={[b.hw * 2 + 0.1, 1, b.hd * 2 + 0.1]} />
          <meshBasicMaterial color="#ffd27a" transparent opacity={0.35} depthWrite={false} />
        </mesh>
      ))}
      {ghost && footprint(ghost).map((b, i) => (
        <mesh key={i} position={[b.x, 0.5, b.z]}>
          <boxGeometry args={[b.hw * 2, 1, b.hd * 2]} />
          <meshBasicMaterial color={ok ? '#5fd35f' : '#e05555'} transparent opacity={0.45} depthWrite={false} />
        </mesh>
      ))}
    </>
  )
}
