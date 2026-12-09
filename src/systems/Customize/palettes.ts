export const WALLS = [
  { id: 'krem', name: 'Krem', color: '#e9d9bd' },
  { id: 'putih', name: 'Putih', color: '#f4f1ea' },
  { id: 'sage', name: 'Hijau lembut', color: '#cfe0c8' },
  { id: 'bata', name: 'Bata muda', color: '#dcae98' },
  { id: 'biru', name: 'Biru langit', color: '#c3d6e3' },
  { id: 'kuning', name: 'Kuning mentega', color: '#efdba5' },
  { id: 'cokelat', name: 'Cokelat susu', color: '#c4a584' },
]
export type FloorPattern = 'checker' | 'stripes'
export const FLOORS: { id: string; name: string; a: string; b: string; pattern: FloorPattern }[] = [
  { id: 'checker', name: 'Keramik krem', a: '#f3e8d2', b: '#e4d3b2', pattern: 'checker' },
  { id: 'wood', name: 'Kayu', a: '#b98b5e', b: '#a97c50', pattern: 'stripes' },
  { id: 'sagetile', name: 'Ubin hijau', a: '#cfe0c8', b: '#b7cfb0', pattern: 'checker' },
  { id: 'slate', name: 'Ubin gelap', a: '#6b625a', b: '#5a524b', pattern: 'checker' },
  { id: 'terracotta', name: 'Terakota', a: '#d9a58f', b: '#c8927b', pattern: 'checker' },
]
export const TABLE_COLORS = [
  { id: 'kayu', name: 'Kayu', color: '#b98b5e' },
  { id: 'putih', name: 'Putih', color: '#f3efe6' },
  { id: 'hitam', name: 'Hitam', color: '#3b2a20' },
  { id: 'hijau', name: 'Hijau', color: '#8fae8b' },
]
export const BRAND_COLORS = ['#8fae8b', '#c98a2b', '#c2554d', '#4f6fa3', '#8e7bc9', '#6f4e37']
export const WALL_COST = 40000
export const FLOOR_COST = 60000
export const TABLE_COLOR_COST = 30000
