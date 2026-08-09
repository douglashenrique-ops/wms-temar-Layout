import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  const products = await prisma.product.findMany({ orderBy: { name: 'asc' } })
  return NextResponse.json(products)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const product = await prisma.product.upsert({
    where: { sku: body.sku },
    update: { name: body.name, packaging: body.packaging, type: body.type },
    create: { sku: body.sku, name: body.name, packaging: body.packaging, type: body.type },
  })
  return NextResponse.json(product, { status: 201 })
}
