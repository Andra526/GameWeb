export type IngredientId = 'coffee' | 'milk' | 'sugar' | 'ice' | 'chocolate' | 'syrup' | 'cup' | 'lid'
  | 'flour' | 'butter' | 'egg' | 'filling' | 'box'
export type RecipeId = 'espresso' | 'americano' | 'cappuccino' | 'latte' | 'mocha' | 'iced' | 'caramel'
  | 'donut' | 'bread' | 'croissant' | 'sandwich'
export type PayMethod = 'cash' | 'digital'
export type StationId = 'cashier' | 'machine' | 'shelf' | 'supplier' | 'door' | 'kitchen' | 'drive'
export type ModalId =
  | 'supplier' | 'inventory' | 'upgrade' | 'report' | 'pause' | 'settings' | 'cashier' | 'machine' | 'daily' | 'staff' | 'business' | 'custom' | 'drive' | 'kitchen'
export type Inventory = Record<IngredientId, number>

export interface Pt { x: number; z: number }

export type TableKind = 'round' | 'square' | 'long'
export interface PlacedTable { id: number; x: number; z: number; rot: number; kind: TableKind }
export type DecorType = 'plant' | 'bigplant' | 'lamp' | 'pendant' | 'rug' | 'art'
export interface PlacedDecor { id: number; type: DecorType; x: number; z: number; rot: number }
export interface ShopLayout { tables: PlacedTable[]; decor: PlacedDecor[]; nextId: number }
export interface ShopStyle { wall: string; floor: string; tableColor: string }
export interface EditSel { kind: 'table' | 'decor'; id: number }
export type LogoId = 'coffee' | 'leaf' | 'star' | 'heart' | 'flame' | 'moon' | 'sun' | 'crown'
export interface Brand { name: string; logo: LogoId; color: string }
export interface Branch {
  id: number
  locationId: string
  level: number
  staff: number
  totalRevenue: number
  totalProfit: number
  lastRevenue: number
  lastProfit: number
  since: number
}
export type Weather = 'sunny' | 'rain'

/** Data satu lokasi (kedai utama atau cabang). Lokasi yang sedang dikunjungi hidup di field utama store. */
export interface SiteData {
  inventory: Inventory
  upgrades: UpgradeState
  layout: ShopLayout
  style: ShopStyle
  staff: Staff[]
  cleanliness: number
  shopOpen: boolean
  ratings: number[]
}
export interface Site {
  id: number
  locationId: string
  since: number
  activeSeconds: number
  totalRevenue: number
  totalProfit: number
  lastRevenue: number
  lastProfit: number
  data: SiteData | null
}

export type StaffRole = 'cashier' | 'barista' | 'baker' | 'cleaner' | 'stocker' | 'driver'
export interface Staff {
  id: number
  role: StaffRole
  name: string
  level: number
  skill: number
  energy: number
  look: Look
  hiredDay: number
}

export interface UpgradeState {
  machine: number
  speed: number
  tables: number
  room: number
  capacity: number
  reputation: number
  decor: string[]
  recipes: RecipeId[]
  kitchen: number
  drive: number
}

export interface Transaction {
  id: number
  day: number
  time: string
  type: 'sale' | 'purchase' | 'upgrade' | 'fee' | 'aid' | 'staff' | 'branch'
  label: string
  amount: number
  cost?: number
  method?: PayMethod
}

export interface Stats {
  revenue: number
  spentIngredients: number
  spentUpgrades: number
  fees: number
  staffCost: number
  branchRevenue: number
  branchProfit: number
  cogs: number
  sold: number
  lost: number
  targetsMet: number
  dayRevenue: number
  dayProfit: number
  daySold: number
  dayLost: number
}

export interface Look {
  skin: string
  hair: string
  shirt: string
  pants: string
  hairStyle: number
  accessory: number
}

export type CustomerPhase = 'enter' | 'queued' | 'toPickup' | 'pickup' | 'toSeat' | 'seated' | 'leaving'
export type OrderStatus = 'none' | 'waiting' | 'accepted' | 'brewing' | 'ready'

export interface Customer {
  id: number
  name: string
  look: Look
  x: number
  z: number
  rot: number
  speed: number
  phase: CustomerPhase
  path: Pt[]
  orderStatus: OrderStatus
  recipeId: RecipeId
  payPref: PayMethod
  patience: number
  maxPatience: number
  pickupSpot: number
  seatId: number
  seatRot: number
  seatTimer: number
  walking: boolean
  sitting: boolean
  dineIn: boolean
  angry: boolean
  gone: boolean
  drive: boolean
}

export interface Brewing { customerId: number; recipeId: RecipeId; total: number; remaining: number; station: 'machine' | 'kitchen' }
export interface Candidate { id: number; role: StaffRole; name: string; skill: number; level: number; look: Look }
export interface Toast { id: number; text: string; kind: 'info' | 'success' | 'warn' }

export interface Receipt {
  id: number
  customer: string
  item: string
  price: number
  tip: number
  fee: number
  method: PayMethod
  cost: number
  profit: number
  time: string
  day: number
}

export interface DailyReport {
  day: number
  revenue: number
  target: number
  profit: number
  sold: number
  lost: number
  met: boolean
  bonus: number
  wages: number
  branchNet: number
}

export interface Settings { music: number; sfx: number }

export interface Persist {
  money: number
  level: number
  xp: number
  day: number
  clock: number
  inventory: Inventory
  upgrades: UpgradeState
  history: Transaction[]
  stats: Stats
  achievements: string[]
  ratings: number[]
  txSeq: number
  staff: Staff[]
  staffSeq: number
  shopOpen: boolean
  brand: Brand
  sites: Site[]
  siteSeq: number
  activeSiteId: number
  style: ShopStyle
  layout: ShopLayout
  weather: Weather
  cleanliness: number
}

export interface SaveData extends Persist { version: 2; branches?: Branch[]; branchSeq?: number }
