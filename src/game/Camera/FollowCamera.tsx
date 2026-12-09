import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { cameraState, keys, playerState } from '../Player/input'
import { clamp } from '../../utils/format'

/** Kamera third-person: ikuti pemain, putar dengan Z/X atau seret mouse, zoom dengan scroll. */
export default function FollowCamera() {
  const camera = useThree((s) => s.camera)
  const dom = useThree((s) => s.gl.domElement)
  const dist = useRef(10)

  useEffect(() => {
    cameraState.yaw = 0
    camera.position.set(playerState.x, 8, playerState.z + 6)
    let dragging = false
    const wheel = (e: WheelEvent) => { dist.current = clamp(dist.current + e.deltaY * 0.005, 6, 16) }
    const down = () => { dragging = true }
    const up = () => { dragging = false }
    const move = (e: PointerEvent) => {
      if (dragging) cameraState.yaw = clamp(cameraState.yaw - e.movementX * 0.005, -0.9, 0.9)
    }
    dom.addEventListener('wheel', wheel, { passive: true })
    dom.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointermove', move)
    return () => {
      dom.removeEventListener('wheel', wheel)
      dom.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointermove', move)
    }
  }, [camera, dom])

  useFrame((_, dt) => {
    if (keys.has('KeyZ')) cameraState.yaw = clamp(cameraState.yaw + dt * 1.4, -0.9, 0.9)
    if (keys.has('KeyX')) cameraState.yaw = clamp(cameraState.yaw - dt * 1.4, -0.9, 0.9)
    const r = dist.current * 0.6
    const h = dist.current * 0.8
    const k = 1 - Math.exp(-6 * Math.min(dt, 0.1))
    camera.position.x += (playerState.x + Math.sin(cameraState.yaw) * r - camera.position.x) * k
    camera.position.y += (h - camera.position.y) * k
    camera.position.z += (playerState.z + Math.cos(cameraState.yaw) * r - camera.position.z) * k
    camera.lookAt(playerState.x, 0.8, playerState.z)
  })
  return null
}
