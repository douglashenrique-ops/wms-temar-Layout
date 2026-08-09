import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const positionId = searchParams.get('positionId') || undefined
  const take = parseInt(searchParams.get('take') || '50')

  const movements = await prisma.movement.findMany({
    where: positionId ? { positionId } : {},
    include: {
      position: { select: { code: true } },
      product:  { select: { name: true, sku: true } },
    },
    orderBy: { createdAt: 'desc' },
    take,
  })
  return NextResponse.json(movements)
}
