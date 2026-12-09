import { Canvas } from '@react-three/fiber'
import Cafe from './Cafe'
import GameLoop from './GameLoop'
import Player from '../Player/Player'
import Customers from '../Customer/Customers'
import StaffActors from '../Staff/StaffActors'
import Interaction from '../Interaction/Interaction'
import FollowCamera from '../Camera/FollowCamera'
import WorldEnvironment from './WorldEnvironment'
import EditLayer from './EditLayer'

export default function Scene() {
  return (
    <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 8, 6], fov: 45, near: 0.1, far: 120 }}>
      <color attach="background" args={['#cfe3d4']} />
      <fog attach="fog" args={['#cfe3d4', 30, 70]} />
      <WorldEnvironment />
      <GameLoop />
      <Cafe />
      <Player />
      <Customers />
      <StaffActors />
      <EditLayer />
      <Interaction />
      <FollowCamera />
    </Canvas>
  )
}
