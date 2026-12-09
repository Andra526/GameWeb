import { useEffect } from 'react'
import { useGameStore } from '../../store/gameStore'
import type { ModalId, StationId } from '../../store/types'
import { cleanShop, toggleShop } from '../../systems/Order/shop'

const STATION_MODAL: Partial<Record<StationId, ModalId>> = {
  cashier: 'cashier', machine: 'machine', shelf: 'inventory', supplier: 'supplier', kitchen: 'kitchen', drive: 'drive',
}

export function useHotkeys(): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const st = useGameStore.getState()
      if (st.screen !== 'playing' || e.repeat) return
      const toggle = (m: ModalId) => {
        if (st.modal === m) st.closeModal()
        else if (st.modal === null) st.openModal(m)
      }
      switch (e.code) {
        case 'Escape':
          if (st.editMoving) useGameStore.setState({ editMoving: false })
          else if (st.modal === 'settings') st.openModal('pause')
          else if (st.modal) st.closeModal()
          else st.openModal('pause')
          break
        case 'KeyP': toggle('pause'); break
        case 'KeyI': toggle('inventory'); break
        case 'KeyU': toggle('upgrade'); break
        case 'KeyR': toggle('report'); break
        case 'KeyH': toggle('staff'); break
        case 'KeyN': toggle('business'); break
        case 'KeyC': toggle('custom'); break
        case 'KeyF': if (st.modal === null) cleanShop(); break
        case 'KeyO': if (st.modal === null) toggleShop(); break
        case 'KeyB':
          if (st.shopOpen) { if (st.modal === null) st.toast('Belanja jarak jauh hanya saat warung tutup (O). Saat buka, datangi toko pemasok.', 'info') }
          else toggle('supplier')
          break
        case 'KeyE':
          if (st.modal === null) {
            if (st.nearStation === 'door') toggleShop()
            else if (st.nearStation) {
              const m = STATION_MODAL[st.nearStation]
              if (m) st.openModal(m)
            }
          } else if (st.modal === 'cashier' || st.modal === 'machine' || st.modal === 'supplier' || st.modal === 'kitchen' || st.modal === 'drive') st.closeModal()
          break
      }
    }
    const onUnload = () => { if (useGameStore.getState().screen === 'playing') useGameStore.getState().save(true) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('beforeunload', onUnload)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('beforeunload', onUnload)
    }
  }, [])
}
