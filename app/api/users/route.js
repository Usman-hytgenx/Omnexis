import { NextResponse } from 'next/server'
import { USERS } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET() {
  const hardcoded = USERS.map(({ password: _, ...u }) => ({ ...u, system: true }))
  const custom = db.users.getAll().map(({ password: _, ...u }) => ({ ...u, system: false }))
  return NextResponse.json([...hardcoded, ...custom])
}

export async function POST(req) {
  const body = await req.json()
  const allUsers = [...USERS, ...db.users.getAll()]
  if (allUsers.find(u => u.email === body.email)) {
    return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
  }
  const user = {
    id: `u${Date.now()}`,
    name: body.name,
    email: body.email,
    password: body.password,
    role: body.role,
    ...(body.role === 'owner' ? { ownerId: body.ownerId || `owner-${Date.now()}` } : {}),
    createdAt: new Date().toISOString(),
  }
  const all = db.users.getAll()
  all.push(user)
  db.users.save(all)
  const { password: _, ...safeUser } = user
  return NextResponse.json(safeUser, { status: 201 })
}
