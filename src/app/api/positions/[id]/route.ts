import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

type Ctx = { params: { id: string } }

// GET /api/positions/:id
export async function GET(_: NextRequest, { params }: Ctx) {
  const pos = await prisma.position.findUnique({
    where: { id: params.id },
    include: {
      product: true,
      movements: { orderBy: { createdAt: 'desc' }, take: 20, include: { product: true } },
    },
  })
  if (!pos) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(pos)
}

// PATCH /api/positions/:id — update allocation, capacity, status, etc.
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const body = await req.json()
  const {
    productId, qty, status, obs, capacity,
    packaging, zone, code,
    fromCode,  // used for transfer history
  } = body

  // Load current state to log movement
  const current = await prisma.position.findUnique({ where: { id: params.id } })
  if (!current) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Determine movement action
  let action = 'EDIÇÃO'
  if (productId && !current.productId) action = 'ALOCAÇÃO'
  else if (!productId && current.productId) action = 'REMOÇÃO'
  else if (fromCode) action = 'TRANSFERÊNCIA'
  else if (status === 'bloqueado') action = 'BLOQUEIO'

  // Build update payload
  const updateData: Record<string, unknown> = {}
  if (productId !== undefined) updateData.productId = productId || null
  if (qty       !== undefined) updateData.qty       = qty
  if (status    !== undefined) updateData.status    = status
  if (obs       !== undefined) updateData.obs       = obs
  if (capacity  !== undefined) updateData.capacity  = capacity
  if (packaging !== undefined) updateData.packaging = packaging
  if (zone      !== undefined) updateData.zone      = zone
  if (code      !== undefined) updateData.code      = code

  // Auto-set status
  if (productId !== undefined) {
    updateData.status = productId ? 'ocupado' : 'livre'
  }
  if (status === 'bloqueado') updateData.status = 'bloqueado'

  const updated = await prisma.position.update({
    where: { id: params.id },
    data: updateData,
    include: { product: true },
  })

  // Log movement
  await prisma.movement.create({
    data: {
      positionId: params.id,
      productId: (productId ?? current.productId) as string | null,
      action,
      fromCode: fromCode ?? null,
      toCode: null,
      qty: qty ?? current.qty,
      user: body.user ?? 'Douglas',
    },
  })

  return NextResponse.json(updated)
}

// DELETE /api/positions/:id
export async function DELETE(_: NextRequest, { params }: Ctx) {
  await prisma.movement.deleteMany({ where: { positionId: params.id } })
  await prisma.position.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
