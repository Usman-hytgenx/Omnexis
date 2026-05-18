import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const containerId = searchParams.get('containerId')

  let result = db.inquiries.getAll()
  if (containerId) result = result.filter(i => i.containerId === containerId)

  return NextResponse.json(result.sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
}

export async function POST(req) {
  const body = await req.json()
  const now = new Date().toISOString()
  const inquiry = {
    ...body,
    id: `inq${Date.now()}`,
    status: 'new',
    adminNotes: '',
    createdAt: now,
    updatedAt: now,
  }

  const allInquiries = db.inquiries.getAll()
  allInquiries.push(inquiry)
  db.inquiries.save(allInquiries)

  // Update container status to inquiry_received
  const allContainers = db.containers.getAll()
  const cIdx = allContainers.findIndex(c => c.id === inquiry.containerId)
  if (cIdx !== -1 && allContainers[cIdx].status === 'listed') {
    allContainers[cIdx].status = 'inquiry_received'
    allContainers[cIdx].updatedAt = now
    db.containers.save(allContainers)
  }

  return NextResponse.json(inquiry, { status: 201 })
}
