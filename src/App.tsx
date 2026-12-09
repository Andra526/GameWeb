import { useGameStore } from './store/gameStore'
import MainMenu from './components/UI/MainMenu'
import HUD from './components/UI/HUD'
import Prompt from './components/UI/Prompt'
import Toasts from './components/UI/Toasts'
import ReceiptCard from './components/UI/ReceiptCard'
import ModalHost from './components/UI/ModalHost'
import { useHotkeys } from './components/UI/useHotkeys'
import Scene from './game/World/Scene'

export default function App() {
  const screen = useGameStore((s) => s.screen)
  useHotkeys()
  return (
    <div className="relative h-full w-full overflow-hidden">
      {screen === 'menu' ? (
        <MainMenu />
      ) : (
        <>
          <Scene />
          <HUD />
          <Prompt />
          <ReceiptCard />
        </>
      )}
      <ModalHost />
      <Toasts />
    </div>
  )
}
