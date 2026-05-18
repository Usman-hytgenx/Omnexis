import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const inspectorId = searchParams.get('inspectorId')
  const status = searchParams.get('status')

  let result = db.inspections.getAll()
  if (inspectorId) result = result.filter(i => i.inspectorId === inspectorId)
  if (status) result = result.filter(i => i.status === status)

  return NextResponse.json(result)
}

export async function POST(req) {
  const body = await req.json()
  const now = new Date().toISOString()
  const inspection = {
    ...body,
    id: `i${Date.now()}`,
    photos: body.photos ?? [],
    status: body.status ?? 'draft',
    adminNotes: '',
    createdAt: now,
    updatedAt: now,
  }

  const allInspections = db.inspections.getAll()
  allInspections.push(inspection)
  db.inspections.save(allInspections)

  // Sync container status
  const allContainers = db.containers.getAll()
  const cIdx = allContainers.findIndex(c => c.id === inspection.containerId)
  if (cIdx !== -1) {
    allContainers[cIdx].status = inspection.status === 'submitted' ? 'admin_review' : 'inspection_pending'
    allContainers[cIdx].updatedAt = now
    db.containers.save(allContainers)
  }

  return NextResponse.json(inspection, { status: 201 })
}
