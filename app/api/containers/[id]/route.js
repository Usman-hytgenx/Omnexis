import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(_, { params }) {
  const { id } = await params
  const container = db.containers.getAll().find(c => c.id === id)
  if (!container) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(container)
}

export async function PATCH(req, { params }) {
  const { id } = await params
  const all = db.containers.getAll()
  const idx = all.findIndex(c => c.id === id)
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const body = await req.json()
  all[idx] = { ...all[idx], ...body, updatedAt: new Date().toISOString() }
  db.containers.save(all)
  return NextResponse.json(all[idx])
}

export async function DELETE(_, { params }) {
  const { id } = await params
  const all = db.containers.getAll()
  const idx = all.findIndex(c => c.id === id)
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  all.splice(idx, 1)
  db.containers.save(all)
  return NextResponse.json({ success: true })
}
