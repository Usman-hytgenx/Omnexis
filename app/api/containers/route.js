import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const ownerId = searchParams.get('ownerId')
  const status = searchParams.get('status')
  const listingStatus = searchParams.get('listingStatus')

  let result = db.containers.getAll()
  if (ownerId) result = result.filter(c => c.ownerId === ownerId)
  if (status) result = result.filter(c => c.status === status)
  if (listingStatus) result = result.filter(c => c.listingStatus === listingStatus)

  return NextResponse.json(result)
}

export async function POST(req) {
  const body = await req.json()
  const now = new Date().toISOString()
  const container = {
    ...body,
    id: `c${Date.now()}`,
    photos: [],
    adminNotes: '',
    listingStatus: 'unlisted',
    quoteStatus: 'not_applicable',
    availabilityStatus: 'unavailable',
    status: 'draft',
    createdAt: now,
    updatedAt: now,
  }
  const all = db.containers.getAll()
  all.push(container)
  db.containers.save(all)
  return NextResponse.json(container, { status: 201 })
}
