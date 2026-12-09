import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import type { Group } from 'three'
import Character, { type Motion } from '../Player/Character'
import { useGameStore } from '../../store/gameStore'
import { ROLES, ratingOf } from '../../systems/Staff/staff'
import { ROOMS } from '../../systems/Economy/upgrades'
import { live, sim } from '../../systems/Order/simState'
import { staffSpot } from '../World/layout'
import { lerpAngle } from '../../utils/format'
import type { Staff } from '../../store/types'

function Actor({ s, index }: { s: Staff; index: number }) {
  const g = useRef<Group>(null)
  const room = useGameStore((st) => st.upgrades.room)
  const motion = useRef<Motion>({ walking: false }).current
  const wander = useRef({ x: -2 + index, z: 1.5, tx: -2 + index, tz: 1.5, wait: Math.random() * 2 })
  const spot = staffSpot(s.role, index, room)
  const cleaner = s.role === 'cleaner'

  useFrame((_, dt) => {
    const o = g.current
    if (!o) return
    const d0 = Math.min(dt, 0.1)
    if (cleaner) {
      const w = wander.current
      const dx = w.tx - w.x
      const dz = w.tz - w.z
      const d = Math.hypot(dx, dz)
      if (d < 0.1) {
        motion.walking = false
        w.wait -= d0
        if (w.wait <= 0) {
          const r = ROOMS[room]
          w.tx = (Math.random() < 0.5 ? -1 : 1) * (1.3 + Math.random() * Math.max(0.5, r.halfW - 2.8))
          w.tz = 0.5 + Math.random() * Math.max(0.5, r.zMax - 2.2)
          w.wait = 1 + Math.random() * 3
        }
      } else {
        const step = Math.min(1.6 * d0, d)
        w.x += (dx / d) * step
        w.z += (dz / d) * step
        o.rotation.y = lerpAngle(o.rotation.y, Math.atan2(dx, dz), 0.2)
        motion.walking = true
      }
      o.position.set(w.x, 0, w.z)
    } else {
      motion.walking = s.role === 'barista' ? live.brewing : s.role === 'baker' ? live.kitchenBusy : (sim.staffTimers.get(s.id) ?? 0) > 0
    }
  })

  return (
    <group
      ref={g}
      position={cleaner ? undefined : ([spot.x, 0, spot.z] as [number, number, number])}
      rotation={cleaner ? undefined : ([0, spot.rot, 0] as [number, number, number])}
    >
      <Character look={s.look} motion={motion} apron={ROLES[s.role].apron} />
      <Html position={[0, 1.95, 0]} center zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
        <div className="flex flex-col items-center gap-0.5">
          <div className="whitespace-nowrap rounded-full bg-espresso/85 px-2 py-0.5 text-[11px] font-bold text-cream">
            {s.name} - {ROLES[s.role].name} ★{ratingOf(s).toFixed(1)}
          </div>
          <div className="h-1.5 w-12 overflow-hidden rounded-full bg-espresso/25">
            <div className={`h-full ${s.energy > 50 ? 'bg-sage' : s.energy > 25 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${s.energy}%` }} />
          </div>
        </div>
      </Html>
    </group>
  )
}

export default function StaffActors() {
  const staff = useGameStore((s) => s.staff)
  const counters: Record<string, number> = {}
  return (
    <>
      {staff.map((s) => {
        const i = counters[s.role] ?? 0
        counters[s.role] = i + 1
        return <Actor key={s.id} s={s} index={i} />
      })}
    </>
  )
}
