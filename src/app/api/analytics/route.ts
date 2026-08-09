import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  const positions = await prisma.position.findMany({ include: { product: true } })

  const total     = positions.length
  const occupied  = positions.filter(p => p.status === 'ocupado').length
  const free      = positions.filter(p => p.status === 'livre').length
  const blocked   = positions.filter(p => p.status === 'bloqueado').length
  const totalCap  = positions.reduce((a, p) => a + p.capacity, 0)
  const stored    = positions.reduce((a, p) => a + p.qty, 0)

  // By zone
  const zones = Array.from(new Set(positions.map(p => p.zone)))
  const byZone = zones.map(zone => {
    const zp = positions.filter(p => p.zone === zone)
    return {
      zone,
      total:    zp.length,
      occupied: zp.filter(p => p.status === 'ocupado').length,
      capacity: zp.reduce((a, p) => a + p.capacity, 0),
      stored:   zp.reduce((a, p) => a + p.qty, 0),
    }
  }).sort((a, b) => b.total - a.total)

  // By packaging
  const pkgs = Array.from(new Set(positions.map(p => p.packaging)))
  const byPackaging = pkgs.map(pkg => {
    const pp = positions.filter(p => p.packaging === pkg)
    return {
      packaging: pkg,
      total:     pp.length,
      occupied:  pp.filter(p => p.status === 'ocupado').length,
      capacity:  pp.reduce((a, p) => a + p.capacity, 0),
    }
  }).sort((a, b) => b.total - a.total)

  // By product type
  const occupied_pos = positions.filter(p => p.product)
  const types = Array.from(new Set(occupied_pos.map(p => p.product!.type)))
  const byType = types.map(type => {
    const tp = occupied_pos.filter(p => p.product!.type === type)
    return {
      type,
      positions: tp.length,
      pallets:   tp.reduce((a, p) => a + p.qty, 0),
    }
  }).sort((a, b) => b.pallets - a.pallets)

  // Top products
  const skus = Array.from(new Set(occupied_pos.map(p => p.product!.sku)))
  const topProducts = skus.map(sku => {
    const sp = occupied_pos.filter(p => p.product!.sku === sku)
    return {
      name:      sp[0].product!.name,
      sku,
      positions: sp.length,
      pallets:   sp.reduce((a, p) => a + p.qty, 0),
    }
  }).sort((a, b) => b.pallets - a.pallets).slice(0, 10)

  return NextResponse.json({
    totalPositions:   total,
    occupied,
    free,
    blocked,
    occupancyPct:     total ? Math.round(occupied / total * 100) : 0,
    totalCapacity:    totalCap,
    storedPallets:    stored,
    availablePallets: totalCap - stored,
    byZone,
    byPackaging,
    byType,
    topProducts,
  })
}
