import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import type { Group } from 'three'
import Character, { type Motion } from '../Player/Character'
import { useGameStore } from '../../store/gameStore'
import { getRecipe } from '../../systems/Recipe/recipes'
import { lerpAngle } from '../../utils/format'
import type { Customer } from '../../store/types'

function Bubble({ c }: { c: Customer }) {
  const ratio = Math.max(0, c.patience / c.maxPatience)
  const bar = ratio > 0.5 ? 'bg-sage' : ratio > 0.25 ? 'bg-amber-400' : 'bg-red-500'
  const recipe = getRecipe(c.recipeId).name
  let text = ''
  if (c.phase === 'leaving') text = c.angry ? '😠' : '😊'
  else if (c.phase === 'seated') text = '☕ Santai'
  else if (c.orderStatus === 'waiting') text = `🛎 ${recipe}`
  else if (c.orderStatus === 'accepted') text = `⏳ ${recipe}`
  else if (c.orderStatus === 'brewing') text = `☕ Dibuat...`
  else if (c.orderStatus === 'ready') text = `✔ ${recipe} siap`
  const showBar = c.phase !== 'leaving' && c.phase !== 'seated'
  return (
    <Html position={[0, c.drive ? 2.0 : 2.05, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
      <div className="flex flex-col items-center gap-0.5">
        {text && (
          <div className="whitespace-nowrap rounded-full bg-foam px-2.5 py-0.5 text-xs font-bold text-espresso shadow-md ring-1 ring-espresso/20">
            {c.drive ? '🚗 ' : ''}{text}
          </div>
        )}
        {showBar && (
          <div className="h-1.5 w-11 overflow-hidden rounded-full bg-espresso/25">
            <div className={`h-full ${bar}`} style={{ width: `${ratio * 100}%` }} />
          </div>
        )}
      </div>
    </Html>
  )
}

function Car({ c, motion }: { c: Customer; motion: Motion }) {
  const wheel = (x: number, z: number) => (
    <mesh position={[x, 0.25, z]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.25, 0.25, 0.2, 10]} />
      <meshStandardMaterial color="#222222" flatShading />
    </mesh>
  )
  return (
    <group>
      <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[1.3, 0.5, 2.5]} /><meshStandardMaterial color={c.look.shirt} flatShading /></mesh>
      <mesh position={[0, 0.95, -0.1]}><boxGeometry args={[1.2, 0.5, 1.4]} /><meshStandardMaterial color="#cfe6f0" transparent opacity={0.5} /></mesh>
      <mesh position={[0, 1.22, -0.1]} castShadow><boxGeometry args={[1.25, 0.06, 1.45]} /><meshStandardMaterial color={c.look.shirt} flatShading /></mesh>
      {wheel(-0.68, 0.8)}{wheel(0.68, 0.8)}{wheel(-0.68, -0.8)}{wheel(0.68, -0.8)}
      <mesh position={[-0.45, 0.5, 1.26]}><boxGeometry args={[0.25, 0.15, 0.04]} /><meshStandardMaterial color="#fff3c9" emissive="#ffcf70" emissiveIntensity={0.6} /></mesh>
      <mesh position={[0.45, 0.5, 1.26]}><boxGeometry args={[0.25, 0.15, 0.04]} /><meshStandardMaterial color="#fff3c9" emissive="#ffcf70" emissiveIntensity={0.6} /></mesh>
      <group position={[-0.28, 0.2, 0]} scale={0.7}>
        <Character look={c.look} motion={motion} />
      </group>
    </group>
  )
}

function CustomerActor({ c }: { c: Customer }) {
  const ref = useRef<Group>(null)
  const motion = useRef<Motion>({ walking: false, sitting: c.drive }).current

  useLayoutEffect(() => {
    if (ref.current) {
      ref.current.position.set(c.x, 0, c.z)
      ref.current.rotation.y = c.rot
    }
  }, [c])

  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    g.position.set(c.x, 0, c.z)
    g.rotation.y = lerpAngle(g.rotation.y, c.rot, 1 - Math.exp(-10 * Math.min(dt, 0.1)))
    if (!c.drive) {
      motion.walking = c.walking
      motion.sitting = c.sitting
    }
  })

  return (
    <group ref={ref}>
      {c.drive ? <Car c={c} motion={motion} /> : <Character look={c.look} motion={motion} />}
      <Bubble c={c} />
    </group>
  )
}

export default function Customers() {
  const customers = useGameStore((s) => s.customers)
  return <>{customers.map((c) => <CustomerActor key={c.id} c={c} />)}</>
}
