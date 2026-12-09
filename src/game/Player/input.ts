export const keys = new Set<string>()
export const playerState = { x: 0, z: -2.6, rot: Math.PI, moving: false }
export const cameraState = { yaw: 0 }

export function resetPlayer(): void {
  playerState.x = 0
  playerState.z = -2.6
  playerState.rot = Math.PI
  cameraState.yaw = 0
}

export function attachInput(): () => void {
  const down = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return
    keys.add(e.code)
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
  }
  const up = (e: KeyboardEvent) => { keys.delete(e.code) }
  const blur = () => keys.clear()
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', blur)
  return () => {
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
    window.removeEventListener('blur', blur)
    keys.clear()
  }
}
