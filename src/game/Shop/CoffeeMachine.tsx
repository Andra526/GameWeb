import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh, MeshStandardMaterial, PointLight } from 'three'
import { live } from '../../systems/Order/simState'

const BODY = ['#9aa0a6', '#c0453c', '#2b2f36', '#d6a84a']
const ACCENT = ['#8fae8b', '#f5ecd9', '#8fae8b', '#3b2a20']

/** Mesin kopi: bentuk berubah sesuai level upgrade, ada uap dan cairan saat menyeduh. */
export default function CoffeeMachine({ level }: { level: number }) {
  const steam = useRef<Mesh[]>([])
  const liquid = useRef<Mesh>(null)
  const light = useRef<PointLight>(null)
  const w = 0.9 + level * 0.18

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const on = live.brewing
    steam.current.forEach((m, i) => {
      if (!m) return
      m.visible = on
      if (on) {
        const p = (t * 0.7 + i * 0.25) % 1
        m.position.y = 0.75 + p * 0.7
        m.scale.setScalar(0.6 + p * 1.2)
        ;(m.material as MeshStandardMaterial).opacity = 0.55 * (1 - p)
      }
    })
    if (liquid.current) {
      liquid.current.visible = on
      const p = Math.max(0.05, live.brewProgress)
      liquid.current.scale.y = p
      liquid.current.position.y = 0.05 + 0.1 * p
    }
    if (light.current) light.current.intensity = on ? 2.5 : 0
  })

  return (
    <group>
      <mesh position={[0, 0.45, -0.1]} castShadow>
        <boxGeometry args={[w, 0.9, 0.6]} />
        <meshStandardMaterial color={BODY[level]} flatShading />
      </mesh>
      <mesh position={[0, 0.92, -0.1]} castShadow>
        <boxGeometry args={[w, 0.1, 0.62]} />
        <meshStandardMaterial color={ACCENT[level]} flatShading />
      </mesh>
      {level >= 2 && (
        <mesh position={[w / 2 + 0.12, 0.45, -0.1]} castShadow>
          <boxGeometry args={[0.22, 0.9, 0.5]} />
          <meshStandardMaterial color={BODY[level]} flatShading />
        </mesh>
      )}
      <mesh position={[0, 0.7, 0.24]}>
        <boxGeometry args={[0.12, 0.1, 0.12]} />
        <meshStandardMaterial color="#444" flatShading />
      </mesh>
      <mesh position={[0, 0.06, 0.28]}>
        <boxGeometry args={[0.5, 0.03, 0.3]} />
        <meshStandardMaterial color="#555" flatShading />
      </mesh>
      <group position={[0, 0, 0.28]}>
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.1, 0.075, 0.24, 8]} />
          <meshStandardMaterial color="#ffffff" flatShading />
        </mesh>
        <mesh ref={liquid} position={[0, 0.1, 0]} visible={false}>
          <cylinderGeometry args={[0.08, 0.065, 0.2, 8]} />
          <meshStandardMaterial color="#4a2c1a" flatShading />
        </mesh>
      </group>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(el) => { if (el) steam.current[i] = el }} position={[w / 2 + 0.1, 0.8, 0.1]} visible={false}>
          <sphereGeometry args={[0.07, 6, 5]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.5} />
        </mesh>
      ))}
      <pointLight ref={light} position={[0, 0.6, 0.5]} color="#ffb870" intensity={0} distance={3} />
    </group>
  )
}
