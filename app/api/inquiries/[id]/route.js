import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(_, { params }) {
  const { id } = await params
  const inquiry = db.inquiries.getAll().find(i => i.id === id)
  if (!inquiry) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(inquiry)
}

export async function PATCH(req, { params }) {
  const { id } = await params
  const all = db.inquiries.getAll()
  const idx = all.findIndex(i => i.id === id)
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const body = await req.json()
  all[idx] = { ...all[idx], ...body, updatedAt: new Date().toISOString() }
  db.inquiries.save(all)
  return NextResponse.json(all[idx])
}
