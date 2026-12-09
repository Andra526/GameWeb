import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { useGameStore } from '../../store/gameStore'
import { ROOMS } from '../../systems/Economy/upgrades'
import { INGREDIENTS } from '../../systems/Inventory/ingredients'
import { FLOORS, TABLE_COLORS, WALLS } from '../../systems/Customize/palettes'
import type { PlacedDecor, PlacedTable } from '../../store/types'
import BrandLogo from '../../components/UI/BrandLogo'
import { getLocation, siteLabel } from '../../systems/Business/locations'
import CoffeeMachine from '../Shop/CoffeeMachine'
import { env } from './env'
import { live } from '../../systems/Order/simState'
import { COUNTER, KITCHEN_POS, MACHINE_POS, SHELF_POS, ZMIN, driveLaneX, driveWindowPos, getSeats, supplierPos } from './layout'

type V3 = [number, number, number]

function Box({ p, s, c, rot, cast = true }: { p: V3; s: V3; c: string; rot?: V3; cast?: boolean }) {
  return (
    <mesh position={p} rotation={rot} castShadow={cast} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} flatShading />
    </mesh>
  )
}

const shade = (hex: string, f: number): string => '#' + new THREE.Color(hex).multiplyScalar(f).getHexString()

function Floor({ halfW, zMax, styleId }: { halfW: number; zMax: number; styleId: string }) {
  const W = halfW * 2
  const D = zMax - ZMIN
  const f = FLOORS.find((x) => x.id === styleId) ?? FLOORS[0]
  const tex = useMemo(() => {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 64
    const g = cv.getContext('2d')!
    g.fillStyle = f.a
    g.fillRect(0, 0, 64, 64)
    if (f.pattern === 'checker') {
      g.fillStyle = f.b
      g.fillRect(0, 0, 32, 32)
      g.fillRect(32, 32, 32, 32)
    } else {
      for (let i = 0; i < 4; i++) {
        g.fillStyle = i % 2 ? f.b : f.a
        g.fillRect(0, i * 16, 64, 16)
        g.fillStyle = 'rgba(0,0,0,0.18)'
        g.fillRect(0, i * 16, 64, 1)
      }
    }
    const t = new THREE.CanvasTexture(cv)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.colorSpace = THREE.SRGBColorSpace
    t.magFilter = THREE.NearestFilter
    t.repeat.set(W / 2, D / 2)
    return t
  }, [W, D, f])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (zMax + ZMIN) / 2]} receiveShadow>
      <planeGeometry args={[W, D]} />
      <meshStandardMaterial map={tex} />
    </mesh>
  )
}

function Tree({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.15, 0.2, 1.6, 6]} /><meshStandardMaterial color="#6f4e37" flatShading /></mesh>
      <mesh position={[0, 2.2, 0]} castShadow><coneGeometry args={[1, 2.2, 7]} /><meshStandardMaterial color="#6f9a6b" flatShading /></mesh>
    </group>
  )
}

/** Cahaya yang menyala otomatis saat malam / hujan. */
function Glow({ y, intensity, light }: { y: number; intensity: number; light: boolean }) {
  const l = useRef<THREE.PointLight>(null)
  const m = useRef<THREE.MeshStandardMaterial>(null)
  useFrame(() => {
    if (l.current) l.current.intensity = env.lightOn * intensity
    if (m.current) m.current.emissiveIntensity = 0.15 + env.lightOn * 1.4
  })
  return (
    <group position={[0, y, 0]}>
      <mesh><sphereGeometry args={[0.09, 6, 5]} /><meshStandardMaterial ref={m} color="#fff3c9" emissive="#ffcf70" emissiveIntensity={0.2} /></mesh>
      {light && <pointLight ref={l} color="#ffd9a0" intensity={0} distance={6} />}
    </group>
  )
}

function GlowWindow({ p, s }: { p: V3; s: V3 }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null)
  useFrame(() => { if (mat.current) mat.current.emissiveIntensity = env.lightOn * 0.9 })
  return (
    <mesh position={p}>
      <boxGeometry args={s} />
      <meshStandardMaterial ref={mat} color="#cfe6f0" emissive="#ffcf70" emissiveIntensity={0} />
    </mesh>
  )
}

function InteriorLights() {
  const l = useRef<THREE.PointLight>(null)
  useFrame(() => { if (l.current) l.current.intensity = 4 + 10 * env.lightOn })
  return <pointLight ref={l} position={[0, 2.8, 1]} color="#ffe0b0" intensity={8} distance={16} />
}

function Shelf() {
  const inv = useGameStore((s) => s.inventory)
  return (
    <group position={[SHELF_POS.x, 0, SHELF_POS.z]}>
      {[0.04, 0.95, 1.75].map((y) => <Box key={y} p={[0, y, 0]} s={[3.2, 0.08, 0.8]} c="#8a6540" />)}
      <Box p={[-1.6, 0.9, 0]} s={[0.08, 1.8, 0.8]} c="#6f4e37" />
      <Box p={[1.6, 0.9, 0]} s={[0.08, 1.8, 0.8]} c="#6f4e37" />
      {INGREDIENTS.map((ing, i) => {
        const f = Math.min(1, inv[ing.id] / ing.packQty)
        const h = 0.12 + 0.5 * f
        const base = [0.08, 0.99, 1.79][Math.min(Math.floor(i / 5), 2)]
        return (
          <group key={ing.id} position={[-1.24 + (i % 5) * 0.62, base, 0.05]}>
            <Box p={[0, h / 2, 0]} s={[0.46, h, 0.4]} c={ing.color} />
            <Box p={[0, h + 0.03, 0]} s={[0.49, 0.06, 0.43]} c="#3b2a20" cast={false} />
          </group>
        )
      })}
    </group>
  )
}

function SupplierStand({ room }: { room: number }) {
  const p = supplierPos(room)
  return (
    <group position={[p.x, 0, p.z]}>
      <Box p={[0, 0.5, 0]} s={[1.0, 1.0, 2.0]} c="#b98b5e" />
      <Box p={[0, 1.04, 0]} s={[1.1, 0.08, 2.1]} c="#3b2a20" />
      {[-0.75, -0.25, 0.25, 0.75].map((z, i) => (
        <Box key={z} p={[-0.1, 2.15, z]} s={[1.3, 0.08, 0.5]} c={i % 2 ? '#f5ecd9' : '#8fae8b'} rot={[0, 0, 0.3]} />
      ))}
      <Box p={[0.45, 1.5, -0.95]} s={[0.08, 1.0, 0.08]} c="#6f4e37" />
      <Box p={[0.45, 1.5, 0.95]} s={[0.08, 1.0, 0.08]} c="#6f4e37" />
      <Box p={[0, 1.3, -0.4]} s={[0.5, 0.4, 0.5]} c="#c9a36b" />
      <Box p={[0, 1.3, 0.4]} s={[0.5, 0.4, 0.5]} c="#c9a36b" />
      <Box p={[0.1, 1.65, 0]} s={[0.4, 0.3, 0.4]} c="#d9b983" />
    </group>
  )
}

function TableMesh({ t, color }: { t: PlacedTable; color: string }) {
  return (
    <group position={[t.x, 0, t.z]} rotation={[0, t.rot, 0]}>
      {t.kind === 'round' && (
        <>
          <mesh position={[0, 0.38, 0]} castShadow><cylinderGeometry args={[0.08, 0.12, 0.76, 6]} /><meshStandardMaterial color="#3b2a20" flatShading /></mesh>
          <mesh position={[0, 0.78, 0]} castShadow receiveShadow><cylinderGeometry args={[0.62, 0.62, 0.06, 10]} /><meshStandardMaterial color={color} flatShading /></mesh>
        </>
      )}
      {t.kind === 'square' && (
        <>
          <Box p={[0, 0.38, 0]} s={[0.14, 0.76, 0.14]} c="#3b2a20" />
          <Box p={[0, 0.78, 0]} s={[1.3, 0.06, 1.3]} c={color} />
        </>
      )}
      {t.kind === 'long' && (
        <>
          <Box p={[-0.8, 0.38, 0]} s={[0.1, 0.76, 0.7]} c="#3b2a20" />
          <Box p={[0.8, 0.38, 0]} s={[0.1, 0.76, 0.7]} c="#3b2a20" />
          <Box p={[0, 0.78, 0]} s={[2.0, 0.06, 1.0]} c={color} />
        </>
      )}
      <mesh position={[0.15, 0.88, 0.1]}><cylinderGeometry args={[0.07, 0.05, 0.14, 8]} /><meshStandardMaterial color="#ffffff" flatShading /></mesh>
    </group>
  )
}

function Chair({ x, z, rot }: { x: number; z: number; rot: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <Box p={[0, 0.25, 0]} s={[0.1, 0.5, 0.1]} c="#3b2a20" />
      <Box p={[0, 0.5, 0]} s={[0.5, 0.08, 0.5]} c="#8fae8b" />
      <Box p={[0, 0.8, -0.22]} s={[0.5, 0.5, 0.06]} c="#7a9a76" />
    </group>
  )
}

function DecorMesh({ d, lamp }: { d: PlacedDecor; lamp: boolean }) {
  switch (d.type) {
    case 'plant':
      return (
        <group position={[d.x, 0, d.z]}>
          <Box p={[0, 0.25, 0]} s={[0.5, 0.5, 0.5]} c="#b98b5e" />
          <mesh position={[0, 0.9, 0]} castShadow><icosahedronGeometry args={[0.45, 0]} /><meshStandardMaterial color="#6f9a6b" flatShading /></mesh>
        </group>
      )
    case 'bigplant':
      return (
        <group position={[d.x, 0, d.z]}>
          <Box p={[0, 0.3, 0]} s={[0.7, 0.6, 0.7]} c="#8a6540" />
          <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.07, 0.09, 0.7, 6]} /><meshStandardMaterial color="#6f4e37" flatShading /></mesh>
          <mesh position={[0, 1.5, 0]} castShadow><icosahedronGeometry args={[0.6, 0]} /><meshStandardMaterial color="#5f8a5b" flatShading /></mesh>
          <mesh position={[0.25, 1.95, 0.1]} castShadow><icosahedronGeometry args={[0.4, 0]} /><meshStandardMaterial color="#6f9a6b" flatShading /></mesh>
        </group>
      )
    case 'lamp':
      return (
        <group position={[d.x, 0, d.z]}>
          <Box p={[0, 0.04, 0]} s={[0.4, 0.08, 0.4]} c="#2b2b2b" />
          <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.03, 0.03, 1.6, 6]} /><meshStandardMaterial color="#2b2b2b" flatShading /></mesh>
          <mesh position={[0, 1.7, 0]}><coneGeometry args={[0.28, 0.3, 8]} /><meshStandardMaterial color="#ffe2a8" flatShading /></mesh>
          <Glow y={1.55} intensity={5} light={lamp} />
        </group>
      )
    case 'pendant':
      return (
        <group position={[d.x, 0, d.z]}>
          <Box p={[0, 2.55, 0]} s={[0.03, 0.5, 0.03]} c="#2b2b2b" cast={false} />
          <mesh position={[0, 2.25, 0]}><coneGeometry args={[0.3, 0.3, 8]} /><meshStandardMaterial color="#ffe2a8" flatShading /></mesh>
          <Glow y={2.08} intensity={4} light={lamp} />
        </group>
      )
    case 'rug':
      return (
        <group position={[d.x, 0.02, d.z]} rotation={[0, d.rot, 0]}>
          <Box p={[0, 0, 0]} s={[2.4, 0.03, 1.6]} c="#8fae8b" cast={false} />
          <Box p={[0, 0.02, 0]} s={[2.1, 0.03, 1.3]} c="#cfe0c8" cast={false} />
        </group>
      )
    case 'art':
      return (
        <group position={[d.x, 2.1, ZMIN + 0.1]}>
          <Box p={[0, 0, 0]} s={[1.0, 0.8, 0.06]} c="#6f4e37" />
          <Box p={[0, 0, 0.04]} s={[0.84, 0.64, 0.02]} c={d.x < 0 ? '#c98a2b' : '#8fae8b'} cast={false} />
        </group>
      )
  }
}

function DoorSign({ open, z }: { open: boolean; z: number }) {
  return (
    <group position={[0, 1.95, z]}>
      <Box p={[0, 0, 0]} s={[0.9, 0.5, 0.06]} c={open ? '#5f8a5b' : '#c2554d'} cast={false} />
      <Box p={[0, 0.35, 0]} s={[0.03, 0.2, 0.03]} c="#2b2b2b" cast={false} />
      {open ? (
        <mesh position={[0, 0, 0.04]}><torusGeometry args={[0.15, 0.04, 6, 12]} /><meshStandardMaterial color="#ffffff" flatShading /></mesh>
      ) : (
        <>
          <Box p={[0, 0, 0.04]} s={[0.4, 0.07, 0.02]} c="#ffffff" rot={[0, 0, Math.PI / 4]} cast={false} />
          <Box p={[0, 0, 0.04]} s={[0.4, 0.07, 0.02]} c="#ffffff" rot={[0, 0, -Math.PI / 4]} cast={false} />
        </>
      )}
    </group>
  )
}

function Kitchen({ level }: { level: number }) {
  const doors = useRef<THREE.MeshStandardMaterial[]>([])
  useFrame(() => { doors.current.forEach((m) => { if (m) m.emissiveIntensity = live.kitchenBusy ? 1.2 : 0.05 }) })
  return (
    <group position={[KITCHEN_POS.x, 0, KITCHEN_POS.z]}>
      <Box p={[0, 0.55, 0]} s={[1.9, 1.1, 0.9]} c="#f5ecd9" />
      <Box p={[0, 1.12, 0]} s={[2.0, 0.06, 1.0]} c="#3b2a20" />
      {Array.from({ length: level }).map((_, i) => (
        <mesh key={i} position={[(i - (level - 1) / 2) * 0.6, 0.5, 0.46]}>
          <boxGeometry args={[0.5, 0.5, 0.04]} />
          <meshStandardMaterial ref={(el) => { if (el) doors.current[i] = el }} color="#3b3b3b" emissive="#ff9a3c" emissiveIntensity={0.05} />
        </mesh>
      ))}
      <mesh position={[-0.6, 1.25, 0.1]}><torusGeometry args={[0.12, 0.05, 6, 10]} /><meshStandardMaterial color="#c98a2b" flatShading /></mesh>
      <mesh position={[-0.15, 1.22, 0.1]}><boxGeometry args={[0.35, 0.15, 0.2]} /><meshStandardMaterial color="#d9a35f" flatShading /></mesh>
      <mesh position={[0.35, 1.25, 0.1]} rotation={[0, 0, 1.2]}><capsuleGeometry args={[0.07, 0.2, 3, 6]} /><meshStandardMaterial color="#e0b05a" flatShading /></mesh>
      <mesh position={[0.7, 1.22, 0.1]}><boxGeometry args={[0.3, 0.14, 0.2]} /><meshStandardMaterial color="#c97a5a" flatShading /></mesh>
      <mesh position={[0, 1.38, 0.1]}><boxGeometry args={[1.7, 0.35, 0.7]} /><meshStandardMaterial color="#cfe6f0" transparent opacity={0.25} /></mesh>
    </group>
  )
}

function DriveWindow({ halfW, zMax, laneX }: { halfW: number; zMax: number; laneX: number }) {
  const z = driveWindowPos(0).z
  return (
    <group>
      <Box p={[-halfW + 0.02, 1.6, z]} s={[0.08, 0.9, 1.6]} c="#cfe6f0" cast={false} />
      <Box p={[-halfW + 0.04, 2.1, z]} s={[0.1, 0.1, 1.8]} c="#3b2a20" cast={false} />
      <Box p={[-halfW + 0.04, 1.1, z]} s={[0.1, 0.1, 1.8]} c="#3b2a20" cast={false} />
      <Box p={[-halfW - 0.45, 1.05, z]} s={[0.7, 0.08, 1.7]} c="#3b2a20" />
      <Box p={[-halfW - 0.6, 2.35, z]} s={[1.1, 0.08, 1.9]} c="#c2554d" rot={[0, 0, -0.25]} />
      <Html position={[-halfW - 0.5, 2.8, z]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-extrabold text-white shadow-lg">DRIVE-THRU</div>
      </Html>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[laneX, -0.012, (zMax - 4) / 2]} receiveShadow>
        <planeGeometry args={[3.2, zMax + 24]} />
        <meshStandardMaterial color="#555555" />
      </mesh>
    </group>
  )
}

const DIRT: [number, number][] = [[-3, 1.5], [3, 2.2], [-2.2, 3.0], [2.4, 3.3], [-4.4, 0.6], [4.4, 1.4], [-1.8, 2.4], [1.9, 0.5]]
function Dirt() {
  const clean = useGameStore((s) => s.cleanliness)
  const n = Math.max(0, Math.min(8, Math.ceil((90 - clean) / 12)))
  return (
    <>
      {DIRT.slice(0, n).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, i]}>
          <circleGeometry args={[0.22, 6]} />
          <meshStandardMaterial color="#6b5a45" />
        </mesh>
      ))}
    </>
  )
}

export default function Cafe() {
  const up = useGameStore((s) => s.upgrades)
  const layout = useGameStore((s) => s.layout)
  const style = useGameStore((s) => s.style)
  const shopOpen = useGameStore((s) => s.shopOpen)
  const brand = useGameStore((s) => s.brand)
  const siteLoc = useGameStore((s) => s.sites.find((x) => x.id === s.activeSiteId)?.locationId ?? 'pusat')
  const loc = getLocation(siteLoc)
  const { halfW, zMax } = ROOMS[up.room]
  const depth = zMax - ZMIN
  const midZ = (zMax + ZMIN) / 2
  const wall = (WALLS.find((w) => w.id === style.wall) ?? WALLS[0]).color
  const sideWall = shade(wall, 0.93)
  const tableColor = (TABLE_COLORS.find((c) => c.id === style.tableColor) ?? TABLE_COLORS[0]).color
  const seats = useMemo(() => getSeats(layout.tables), [layout.tables])
  const lampIds = useMemo(() => {
    const ids = new Set<number>()
    let n = 0
    for (const d of layout.decor) if ((d.type === 'lamp' || d.type === 'pendant') && n++ < 3) ids.add(d.id)
    return ids
  }, [layout.decor])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} receiveShadow><planeGeometry args={[120, 120]} /><meshStandardMaterial color={loc.ground} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, zMax + 2]} receiveShadow><planeGeometry args={[60, 4]} /><meshStandardMaterial color="#d6cdbb" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, zMax + 8]} receiveShadow><planeGeometry args={[60, 7]} /><meshStandardMaterial color="#6b6b6b" /></mesh>
      <Tree x={-halfW - 6} z={zMax + 1.5} />
      <Tree x={halfW + 3} z={zMax + 1.5} />
      <Tree x={-halfW - 6.5} z={0} />
      <Box p={[-halfW - 6, 3, -6]} s={[4, 6, 4]} c={loc.bld1} />
      <Box p={[halfW + 6, 4, -4]} s={[4, 8, 4]} c={loc.bld2} />

      <Floor halfW={halfW} zMax={zMax} styleId={style.floor} />

      <Box p={[0, 1.6, ZMIN - 0.1]} s={[halfW * 2 + 0.4, 3.2, 0.2]} c={wall} />
      <Box p={[0, 0.45, ZMIN + 0.02]} s={[halfW * 2, 0.9, 0.06]} c="#8a6a4f" cast={false} />
      <Box p={[-halfW - 0.1, 1.3, midZ]} s={[0.2, 2.6, depth]} c={sideWall} />
      <Box p={[halfW + 0.1, 1.3, midZ]} s={[0.2, 2.6, depth]} c={sideWall} />
      <Box p={[-(halfW + 1.2) / 2, 0.45, zMax + 0.1]} s={[halfW - 1.2, 0.9, 0.2]} c={sideWall} />
      <Box p={[(halfW + 1.2) / 2, 0.45, zMax + 0.1]} s={[halfW - 1.2, 0.9, 0.2]} c={sideWall} />
      <Box p={[-1.3, 1.2, zMax + 0.1]} s={[0.12, 2.4, 0.2]} c="#6f4e37" />
      <Box p={[1.3, 1.2, zMax + 0.1]} s={[0.12, 2.4, 0.2]} c="#6f4e37" />
      <Box p={[0, 2.45, zMax + 0.1]} s={[2.72, 0.2, 0.2]} c="#6f4e37" />
      <Box p={[0, 2.8, zMax + 0.1]} s={[2.4, 0.4, 0.1]} c={brand.color} />
      <DoorSign open={shopOpen} z={zMax + 0.25} />
      <Html position={[0, 3.35, zMax + 0.25]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <div className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-sm font-extrabold text-white shadow-lg" style={{ background: brand.color }}>
          <BrandLogo logo={brand.logo} size={15} />
          {siteLabel(brand.name, loc)}
        </div>
      </Html>
      <GlowWindow p={[-halfW + 0.02, 1.6, 0.8]} s={[0.05, 0.9, 1.8]} />
      <GlowWindow p={[halfW - 0.02, 1.6, 0.8]} s={[0.05, 0.9, 1.8]} />

      <Box p={[0, 2.0, ZMIN + 0.1]} s={[2.6, 1.0, 0.08]} c="#2f4a3a" />
      {[0, 1, 2].map((i) => <Box key={i} p={[-0.6 + i * 0.1, 2.25 - i * 0.22, ZMIN + 0.16]} s={[1.0 + i * 0.4, 0.05, 0.02]} c="#f5ecd9" cast={false} />)}

      <Box p={[COUNTER.x, 0.5, COUNTER.z]} s={[COUNTER.hw * 2, 1.0, COUNTER.hd * 2]} c="#6f4e37" />
      <Box p={[COUNTER.x, 1.04, COUNTER.z]} s={[COUNTER.hw * 2 + 0.2, 0.08, COUNTER.hd * 2 + 0.15]} c="#3b2a20" />
      <Box p={[0.9, 1.25, -1.25]} s={[0.5, 0.3, 0.4]} c="#2b2b2b" />
      <Box p={[0.9, 1.45, -1.35]} s={[0.45, 0.3, 0.05]} c="#8fae8b" rot={[-0.3, 0, 0]} />
      <Box p={[-0.8, 1.15, -1.2]} s={[0.4, 0.12, 0.3]} c="#c9a36b" />

      <Box p={[MACHINE_POS.x, 0.5, MACHINE_POS.z]} s={[2.6, 1.0, 1.0]} c="#6f4e37" />
      <Box p={[MACHINE_POS.x, 1.03, MACHINE_POS.z]} s={[2.7, 0.06, 1.1]} c="#3b2a20" />
      <group position={[MACHINE_POS.x - 0.2, 1.06, MACHINE_POS.z - 0.05]}><CoffeeMachine level={up.machine} /></group>
      <mesh position={[MACHINE_POS.x + 0.95, 1.3, MACHINE_POS.z]} castShadow><cylinderGeometry args={[0.18, 0.22, 0.5, 8]} /><meshStandardMaterial color="#2b2b2b" flatShading /></mesh>

      <Shelf />
      <SupplierStand room={up.room} />

      {layout.tables.map((t) => <TableMesh key={t.id} t={t} color={tableColor} />)}
      {seats.map((s) => <Chair key={s.id} x={s.x} z={s.z} rot={s.rot} />)}
      {layout.decor.map((d) => <DecorMesh key={d.id} d={d} lamp={lampIds.has(d.id)} />)}

      {up.kitchen > 0 && <Kitchen level={up.kitchen} />}
      {up.drive > 0 && <DriveWindow halfW={halfW} zMax={zMax} laneX={driveLaneX(up.room)} />}
      <Dirt />
      <InteriorLights />
    </group>
  )
}
