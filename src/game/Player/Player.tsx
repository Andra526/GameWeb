import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import Character, { type Motion } from './Character'
import { attachInput, cameraState, keys, playerState } from './input'
import { useGameStore } from '../../store/gameStore'
import { getBounds, getObstacles, moveWithCollision } from '../World/layout'
import { lerpAngle } from '../../utils/format'
import type { Look } from '../../store/types'

const LOOK: Look = { skin: '#f2c9a0', hair: '#3b2a20', shirt: '#f5ecd9', pants: '#3b2a20', hairStyle: 0, accessory: 0 }

export default function Player() {
  const g = useRef<Group>(null)
  const motion = useRef<Motion>({ walking: false }).current

  useEffect(() => {
    playerState.x = 0
    playerState.z = -2.6
    playerState.rot = Math.PI
    if (g.current) {
      g.current.position.set(0, 0, -2.6)
      g.current.rotation.y = Math.PI
    }
    return attachInput()
  }, [])

  useFrame((_, dt) => {
    const st = useGameStore.getState()
    const canMove = st.modal === null || st.modal === 'cashier' || st.modal === 'machine' || st.modal === 'kitchen' || st.modal === 'drive'
    let fx = 0
    let fy = 0
    if (canMove) {
      if (keys.has('KeyW') || keys.has('ArrowUp')) fy += 1
      if (keys.has('KeyS') || keys.has('ArrowDown')) fy -= 1
      if (keys.has('KeyD') || keys.has('ArrowRight')) fx += 1
      if (keys.has('KeyA') || keys.has('ArrowLeft')) fx -= 1
    }
    const d = Math.min(dt, 0.1)
    if (fx !== 0 || fy !== 0) {
      const len = Math.hypot(fx, fy)
      fx /= len
      fy /= len
      const yaw = cameraState.yaw
      const dirX = fx * Math.cos(yaw) - fy * Math.sin(yaw)
      const dirZ = -fx * Math.sin(yaw) - fy * Math.cos(yaw)
      const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 5.2 : 3.6
      const room = st.upgrades.room
      const p = moveWithCollision(
        playerState.x, playerState.z,
        playerState.x + dirX * speed * d, playerState.z + dirZ * speed * d,
        getObstacles(room, st.layout), getBounds(room),
      )
      playerState.x = p.x
      playerState.z = p.z
      playerState.rot = lerpAngle(playerState.rot, Math.atan2(dirX, dirZ), 1 - Math.exp(-14 * d))
      motion.walking = true
    } else {
      motion.walking = false
    }
    playerState.moving = motion.walking
    if (g.current) {
      g.current.position.set(playerState.x, 0, playerState.z)
      g.current.rotation.y = playerState.rot
    }
  })

  return (
    <group ref={g}>
      <Character look={LOOK} motion={motion} apron="#8fae8b" />
    </group>
  )
}
