import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/gameStore'
import { ROOMS } from '../../systems/Economy/upgrades'
import { daylightAt } from '../../systems/Environment/calendar'
import { clamp, hourOf } from '../../utils/format'
import { env } from './env'

const C = {
  dawn: new THREE.Color('#f3d8b8'),
  day: new THREE.Color('#cde6f0'),
  sunset: new THREE.Color('#f0a98a'),
  night: new THREE.Color('#1c2338'),
  rain: new THREE.Color('#8d9aa0'),
  sunDay: new THREE.Color('#fff2d8'),
  sunLow: new THREE.Color('#ffb27a'),
  moon: new THREE.Color('#8fa3d9'),
}
const DROPS = 260

function Rain() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const drops = useMemo(
    () => Array.from({ length: DROPS }, () => ({ x: (Math.random() - 0.5) * 30, y: Math.random() * 12, z: Math.random() * 26 - 8, v: 14 + Math.random() * 6 })),
    [],
  )
  useFrame((_, dt) => {
    const m = ref.current
    if (!m) return
    m.visible = env.rainAmount > 0.05
    if (!m.visible) return
    const d0 = Math.min(dt, 0.1)
    for (let i = 0; i < DROPS; i++) {
      const d = drops[i]
      d.y -= d.v * d0
      if (d.y < 0) d.y += 12
      dummy.position.set(d.x, d.y, d.z)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, DROPS]} frustumCulled={false}>
      <boxGeometry args={[0.015, 0.5, 0.015]} />
      <meshBasicMaterial color="#cfe0ea" transparent opacity={0.55} />
    </instancedMesh>
  )
}

function StreetLamps() {
  const room = useGameStore((s) => s.upgrades.room)
  const { halfW, zMax } = ROOMS[room]
  const lights = useRef<THREE.PointLight[]>([])
  const mats = useRef<THREE.MeshStandardMaterial[]>([])
  useFrame(() => {
    lights.current.forEach((l) => { if (l) l.intensity = env.lightOn * 8 })
    mats.current.forEach((m) => { if (m) m.emissiveIntensity = 0.1 + env.lightOn * 1.5 })
  })
  return (
    <>
      {[-1, 1].map((s, i) => (
        <group key={s} position={[s * (halfW + 3.8), 0, zMax + 1.6]}>
          <mesh position={[0, 1.6, 0]} castShadow><cylinderGeometry args={[0.06, 0.08, 3.2, 6]} /><meshStandardMaterial color="#3b3b3b" flatShading /></mesh>
          <mesh position={[0, 3.25, 0]}>
            <sphereGeometry args={[0.22, 8, 6]} />
            <meshStandardMaterial ref={(el) => { if (el) mats.current[i] = el }} color="#fff3c9" emissive="#ffcf70" emissiveIntensity={0.1} />
          </mesh>
          <pointLight ref={(el) => { if (el) lights.current[i] = el }} position={[0, 3.1, 0]} color="#ffd9a0" intensity={0} distance={9} />
        </group>
      ))}
    </>
  )
}

/** Siklus pagi-siang-sore-malam, matahari, warna langit, hujan, dan lampu jalan. */
export default function WorldEnvironment() {
  const scene = useThree((s) => s.scene)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const sun = useRef<THREE.DirectionalLight>(null)
  const tmp = useMemo(() => new THREE.Color(), [])
  const rainTint = useMemo(() => new THREE.Color(), [])

  useFrame((_, dt) => {
    const st = useGameStore.getState()
    const h = hourOf(st.clock)
    const rain = st.weather === 'rain'
    const k = 1 - Math.exp(-2 * Math.min(dt, 0.1))
    const dl = daylightAt(h)
    const dlEff = dl * (rain ? 0.72 : 1)
    env.daylight += (dlEff - env.daylight) * k
    env.rainAmount += ((rain ? 1 : 0) - env.rainAmount) * k
    env.lightOn += (clamp((0.85 - dlEff) / 0.35, 0, 1) - env.lightOn) * k

    if (h < 7.5) tmp.copy(C.dawn).lerp(C.day, clamp((h - 6) / 1.5, 0, 1))
    else if (h < 15.5) tmp.copy(C.day)
    else if (h < 18) tmp.copy(C.day).lerp(C.sunset, (h - 15.5) / 2.5)
    else if (h < 19.5) tmp.copy(C.sunset).lerp(C.night, (h - 18) / 1.5)
    else tmp.copy(C.night)
    rainTint.copy(C.rain).multiplyScalar(Math.max(0.15, dl))
    tmp.lerp(rainTint, 0.6 * env.rainAmount)
    if (scene.background instanceof THREE.Color) scene.background.copy(tmp)
    if (scene.fog) scene.fog.color.copy(tmp)

    if (hemi.current) hemi.current.intensity = 0.25 + 0.75 * env.daylight
    const l = sun.current
    if (l) {
      const ang = ((clamp(h, 6, 24) - 6) / 18) * Math.PI
      const y = Math.max(3, Math.sin(ang) * 14)
      l.position.set(Math.cos(ang) * 14, y, 8)
      l.intensity = 0.12 + 1.5 * env.daylight
      const low = 1 - clamp((y - 3) / 8, 0, 1)
      l.color.copy(C.sunDay).lerp(C.sunLow, low)
      if (dl < 0.3) l.color.lerp(C.moon, (0.3 - dl) / 0.2)
    }
  })

  return (
    <>
      <hemisphereLight ref={hemi} args={['#fff4e0', '#c9b79c', 0.9]} />
      <directionalLight
        ref={sun}
        position={[8, 14, 8]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={1}
        shadow-camera-far={40}
      />
      <Rain />
      <StreetLamps />
    </>
  )
}
