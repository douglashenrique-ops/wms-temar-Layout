export interface Position {
  id: string
  code: string
  zone: string
  row: number
  col: number
  packaging: string
  capacity: number
  productId?: string | null
  product?: Product | null
  qty: number
  status: 'livre' | 'ocupado' | 'bloqueado'
  obs?: string | null
  updatedAt: string
}

export interface Product {
  id: string
  sku: string
  name: string
  packaging: string
  type: string
}

export interface Movement {
  id: string
  positionId: string
  position?: { code: string }
  productId?: string | null
  product?: { name: string } | null
  action: string
  fromCode?: string | null
  toCode?: string | null
  qty?: number | null
  user: string
  createdAt: string
}

export interface Analytics {
  totalPositions: number
  occupied: number
  free: number
  blocked: number
  occupancyPct: number
  totalCapacity: number
  storedPallets: number
  availablePallets: number
  byZone: { zone: string; total: number; occupied: number; capacity: number; stored: number }[]
  byPackaging: { packaging: string; total: number; occupied: number; capacity: number }[]
  byType: { type: string; positions: number; pallets: number }[]
  topProducts: { name: string; sku: string; positions: number; pallets: number }[]
}
