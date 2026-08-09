import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// POST /api/import — CSV body: ENDEREÇO,PRODUTO,SKU,EMBALAGEM,TIPO,QTDE
export async function POST(req: NextRequest) {
  const text = await req.text()
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean)

  let updated = 0, notFound = 0, errors = 0
  const errorList: string[] = []

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (i === 0 && line.toLowerCase().includes('endereço')) continue // skip header

    const parts = line.split(',').map(s => s.trim().replace(/^"|"$/g, ''))
    const [code, productName, sku, packaging, type, qtyStr] = parts

    if (!code) continue

    const pos = await prisma.position.findUnique({ where: { code: code.toUpperCase() } })
    if (!pos) { notFound++; continue }

    try {
      let productId: string | null = null
      if (productName || sku) {
        const prod = await prisma.product.upsert({
          where: { sku: (sku || code).toUpperCase() },
          update: { name: productName || sku },
          create: {
            sku:       (sku || code).toUpperCase(),
            name:      productName || sku,
            packaging: packaging || pos.packaging,
            type:      type || 'OUTROS',
          },
        })
        productId = prod.id
      }

      const qty = parseInt(qtyStr) || (productId ? pos.capacity : 0)
      await prisma.position.update({
        where: { id: pos.id },
        data: {
          productId,
          qty:    productId ? qty : 0,
          status: productId ? 'ocupado' : 'livre',
        },
      })

      await prisma.movement.create({
        data: {
          positionId: pos.id,
          productId,
          action: productId ? 'ALOCAÇÃO' : 'REMOÇÃO',
          qty,
          user: 'Importação CSV',
        },
      })
      updated++
    } catch (e) {
      errors++
      errorList.push(`${code}: ${e}`)
    }
  }

  return NextResponse.json({ updated, notFound, errors, errorList })
}
