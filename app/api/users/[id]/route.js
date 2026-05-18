import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PATCH(req, { params }) {
  const { id } = await params
  const body = await req.json()
  const all = db.users.getAll()
  const idx = all.findIndex(u => u.id === id)
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  all[idx] = { ...all[idx], ...body, updatedAt: new Date().toISOString() }
  db.users.save(all)
  const { password: _, ...safeUser } = all[idx]
  return NextResponse.json(safeUser)
}

export async function DELETE(_, { params }) {
  const { id } = await params
  const all = db.users.getAll()
  const idx = all.findIndex(u => u.id === id)
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  all.splice(idx, 1)
  db.users.save(all)
  return NextResponse.json({ success: true })
}
