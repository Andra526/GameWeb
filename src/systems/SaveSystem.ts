import type { SaveData, Settings } from '../store/types'

const SAVE_KEY = 'coffee-shop-sim-save-v2'
const SETTINGS_KEY = 'coffee-shop-sim-settings-v1'

export function saveGame(data: SaveData): void {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)) } catch { /* penyimpanan penuh/diblokir */ }
}

export function loadGame(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as SaveData
    return parsed.version === 2 ? parsed : null
  } catch {
    return null
  }
}

export const hasSave = (): boolean => loadGame() !== null

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) return { music: 0.5, sfx: 0.7, ...(JSON.parse(raw) as Partial<Settings>) }
  } catch { /* abaikan */ }
  return { music: 0.5, sfx: 0.7 }
}

export function saveSettings(s: Settings): void {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)) } catch { /* abaikan */ }
}
