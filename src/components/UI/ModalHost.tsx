import { useGameStore } from '../../store/gameStore'
import SupplierModal from './modals/SupplierModal'
import InventoryModal from './modals/InventoryModal'
import UpgradeModal from './modals/UpgradeModal'
import ReportModal from './modals/ReportModal'
import PauseModal from './modals/PauseModal'
import SettingsModal from './modals/SettingsModal'
import CashierModal from './modals/CashierModal'
import MachineModal from './modals/MachineModal'
import DailyModal from './modals/DailyModal'
import StaffModal from './modals/StaffModal'
import KitchenModal from './modals/KitchenModal'
import DriveModal from './modals/DriveModal'
import BusinessModal from './modals/BusinessModal'
import CustomizeModal from './modals/CustomizeModal'

export default function ModalHost() {
  const modal = useGameStore((s) => s.modal)
  switch (modal) {
    case 'supplier': return <SupplierModal />
    case 'inventory': return <InventoryModal />
    case 'upgrade': return <UpgradeModal />
    case 'report': return <ReportModal />
    case 'pause': return <PauseModal />
    case 'settings': return <SettingsModal />
    case 'cashier': return <CashierModal />
    case 'machine': return <MachineModal />
    case 'daily': return <DailyModal />
    case 'staff': return <StaffModal />
    case 'kitchen': return <KitchenModal />
    case 'drive': return <DriveModal />
    case 'business': return <BusinessModal />
    case 'custom': return <CustomizeModal />
    default: return null
  }
}
