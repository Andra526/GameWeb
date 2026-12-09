import { useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from '../../store/gameStore'
import { resetSim } from '../../systems/Order/simState'
import { tickSimulation } from '../../systems/Order/simulation'

export default function GameLoop() {
  useEffect(() => { resetSim(useGameStore.getState().clock) }, [])
  useFrame((_, dt) => tickSimulation(dt))
  return null
}
