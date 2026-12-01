import { Apple, Candy, Carrot, CookingPot, Cookie, Droplet, Drumstick, Egg, Milk, Package, Sandwich, Wheat, Wine } from 'lucide-react'

const ICONS: Record<string, typeof Milk> = {
  milk: Milk,
  eggs: Egg,
  buckwheat: Wheat,
  pasta: CookingPot,
  chicken: Drumstick,
  bread: Sandwich,
  potato: Package,
  carrot: Carrot,
  oil: Droplet,
  sugar: Candy,
  cheese: Cookie,
  apple: Apple,
  wine: Wine,
}

export function ProductIcon({ sku, size = 20, className = '' }: { sku: string; size?: number; className?: string }) {
  const Icon = ICONS[sku] ?? Package
  return <Icon size={size} className={className} strokeWidth={1.6} aria-hidden="true" />
}
