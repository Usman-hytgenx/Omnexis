import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(_, { params }) {
  const { id } = await params
  const inspection = db.inspections.getAll().find(i => i.id === id)
  if (!inspection) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(inspection)
}

export async function PATCH(req, { params }) {
  const { id } = await params
  const now = new Date().toISOString()
  const body = await req.json()

  const allInspections = db.inspections.getAll()
  const idx = allInspections.findIndex(i => i.id === id)
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  allInspections[idx] = { ...allInspections[idx], ...body, updatedAt: now }
  db.inspections.save(allInspections)

  // Sync container status based on decision
  const inspection = allInspections[idx]
  const allContainers = db.containers.getAll()
  const cIdx = allContainers.findIndex(c => c.id === inspection.containerId)
  if (cIdx !== -1) {
    if (body.status === 'approved') {
      allContainers[cIdx].status = 'approved'
      allContainers[cIdx].inspectionDate = now.split('T')[0]
      // Copy inspection photos to container so they show on marketplace
      if (inspection.photos.length > 0) {
        allContainers[cIdx].photos = inspection.photos
      }
    } else if (body.status === 'rejected') {
      allContainers[cIdx].status = 'inspected'
    } else if (body.status === 'submitted') {
      allContainers[cIdx].status = 'admin_review'
    }
    allContainers[cIdx].updatedAt = now
    db.containers.save(allContainers)
  }

  return NextResponse.json(allInspections[idx])
}
