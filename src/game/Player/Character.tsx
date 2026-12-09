import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import type { Look } from '../../store/types'

export interface Motion { walking: boolean; sitting?: boolean }

/** Karakter low-poly dari primitif. Menghadap +Z. Animasi dibaca dari objek motion tiap frame. */
export default function Character({ look, motion, apron }: { look: Look; motion: Motion; apron?: string }) {
  const root = useRef<Group>(null)
  const legL = useRef<Group>(null)
  const legR = useRef<Group>(null)
  const armL = useRef<Group>(null)
  const armR = useRef<Group>(null)
  const t = useRef(Math.random() * 10)

  useFrame((_, dt) => {
    t.current += dt * (motion.walking ? 9 : 1.5)
    const sit = !!motion.sitting
    const sw = motion.walking ? Math.sin(t.current) * 0.7 : 0
    if (legL.current) legL.current.rotation.x = sit ? -Math.PI / 2 : sw
    if (legR.current) legR.current.rotation.x = sit ? -Math.PI / 2 : -sw
    if (armL.current) armL.current.rotation.x = sit ? -0.6 : -sw * 0.8
    if (armR.current) armR.current.rotation.x = sit ? -0.6 : sw * 0.8
    if (root.current) root.current.position.y = sit ? 0.05 : motion.walking ? Math.abs(Math.sin(t.current)) * 0.05 : 0
  })

  const m = (c: string) => <meshStandardMaterial color={c} flatShading />
  return (
    <group ref={root}>
      <group ref={legL} position={[-0.11, 0.5, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow><boxGeometry args={[0.17, 0.5, 0.2]} />{m(look.pants)}</mesh>
      </group>
      <group ref={legR} position={[0.11, 0.5, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow><boxGeometry args={[0.17, 0.5, 0.2]} />{m(look.pants)}</mesh>
      </group>
      <mesh position={[0, 0.78, 0]} castShadow><boxGeometry args={[0.46, 0.56, 0.28]} />{m(look.shirt)}</mesh>
      {apron && <mesh position={[0, 0.7, 0.145]}><boxGeometry args={[0.36, 0.42, 0.02]} />{m(apron)}</mesh>}
      <group ref={armL} position={[-0.31, 1.02, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow><boxGeometry args={[0.12, 0.44, 0.14]} />{m(look.shirt)}</mesh>
        <mesh position={[0, -0.44, 0]}><sphereGeometry args={[0.07, 6, 5]} />{m(look.skin)}</mesh>
      </group>
      <group ref={armR} position={[0.31, 1.02, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow><boxGeometry args={[0.12, 0.44, 0.14]} />{m(look.shirt)}</mesh>
        <mesh position={[0, -0.44, 0]}><sphereGeometry args={[0.07, 6, 5]} />{m(look.skin)}</mesh>
      </group>
      <mesh position={[0, 1.3, 0]} castShadow><sphereGeometry args={[0.2, 8, 6]} />{m(look.skin)}</mesh>
      <mesh position={[-0.07, 1.32, 0.18]}><boxGeometry args={[0.04, 0.05, 0.03]} />{m('#2b2b2b')}</mesh>
      <mesh position={[0.07, 1.32, 0.18]}><boxGeometry args={[0.04, 0.05, 0.03]} />{m('#2b2b2b')}</mesh>
      <mesh position={[0, 1.33, -0.01]}><sphereGeometry args={[0.215, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />{m(look.hair)}</mesh>
      {look.hairStyle === 1 && <mesh position={[0, 1.2, -0.14]}><boxGeometry args={[0.38, 0.4, 0.1]} />{m(look.hair)}</mesh>}
      {look.hairStyle === 2 && <mesh position={[0, 1.56, -0.05]}><sphereGeometry args={[0.09, 6, 5]} />{m(look.hair)}</mesh>}
      {look.accessory === 1 && (
        <group position={[0, 1.5, 0]}>
          <mesh><cylinderGeometry args={[0.15, 0.17, 0.1, 8]} />{m(look.pants)}</mesh>
          <mesh position={[0, -0.04, 0.15]}><boxGeometry args={[0.28, 0.03, 0.14]} />{m(look.pants)}</mesh>
        </group>
      )}
      {look.accessory === 2 && (
        <group position={[0, 1.33, 0.19]}>
          <mesh position={[-0.07, 0, 0]}><boxGeometry args={[0.09, 0.07, 0.02]} />{m('#1a1a1a')}</mesh>
          <mesh position={[0.07, 0, 0]}><boxGeometry args={[0.09, 0.07, 0.02]} />{m('#1a1a1a')}</mesh>
        </group>
      )}
    </group>
  )
}
