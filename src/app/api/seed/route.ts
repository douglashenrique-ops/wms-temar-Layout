import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
import { POSITIONS_DATA } from '@/lib/positions-data'

export async function POST() {
  try {
    // Upsert all positions (keeps existing allocations if product already assigned)
    for (const p of POSITIONS_DATA) {
      // Upsert product if defined
      let productId: string | undefined
      if (p.sku && p.productName) {
        const prod = await prisma.product.upsert({
          where: { sku: p.sku },
          update: {},
          create: {
            sku: p.sku,
            name: p.productName,
            packaging: p.packaging,
            type: p.productType ?? 'CERVEJA',
          },
        })
        productId = prod.id
      }

      await prisma.position.upsert({
        where: { code: p.code },
        update: {
          zone: p.zone,
          row: p.row,
          col: p.col,
          packaging: p.packaging,
          capacity: p.capacity,
        },
        create: {
          code: p.code,
          zone: p.zone,
          row: p.row,
          col: p.col,
          packaging: p.packaging,
          capacity: p.capacity,
          productId: productId ?? null,
          qty: productId ? p.capacity : 0,
          status: productId ? 'ocupado' : 'livre',
        },
      })
    }

    const count = await prisma.position.count()
    return NextResponse.json({ ok: true, positions: count })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
