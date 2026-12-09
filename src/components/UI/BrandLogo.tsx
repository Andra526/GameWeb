import { Coffee, Crown, Flame, Heart, Leaf, Moon, Star, Sun } from 'lucide-react'
import type { LogoId } from '../../store/types'

const ICONS = { coffee: Coffee, leaf: Leaf, star: Star, heart: Heart, flame: Flame, moon: Moon, sun: Sun, crown: Crown }

export default function BrandLogo({ logo, size = 18, color }: { logo: LogoId; size?: number; color?: string }) {
  const Icon = ICONS[logo]
  return <Icon size={size} color={color} />
}
