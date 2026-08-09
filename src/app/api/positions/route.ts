import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET /api/positions?zone=&status=&search=
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const zone    = searchParams.get('zone')    || undefined
  const status  = searchParams.get('status')  || undefined
  const search  = searchParams.get('search')  || undefined
  const packaging = searchParams.get('packaging') || undefined

  const positions = await prisma.position.findMany({
    where: {
      ...(zone    ? { zone }    : {}),
      ...(status  ? { status }  : {}),
      ...(packaging ? { packaging } : {}),
      ...(search  ? {
        OR: [
          { code: { contains: search, mode: 'insensitive' } },
          { product: { name: { contains: search, mode: 'insensitive' } } },
          { product: { sku:  { contains: search, mode: 'insensitive' } } },
        ]
      } : {}),
    },
    include: { product: true },
    orderBy: { code: 'asc' },
  })

  return NextResponse.json(positions)
}

// POST /api/positions — create new position
export async function POST(req: NextRequest) {
  const body = await req.json()
  const position = await prisma.position.create({
    data: {
      code:      body.code,
      zone:      body.zone,
      row:       body.row ?? 0,
      col:       body.col ?? 0,
      packaging: body.packaging ?? 'PET',
      capacity:  body.capacity ?? 0,
      status:    'livre',
    },
    include: { product: true },
  })
  return NextResponse.json(position, { status: 201 })
}
