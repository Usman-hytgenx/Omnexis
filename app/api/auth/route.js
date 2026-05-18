import { NextResponse } from 'next/server'
import { USERS } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(req) {
  const { email, password } = await req.json()
  const allUsers = [...USERS, ...db.users.getAll()]
  const user = allUsers.find(u => u.email === email && u.password === password) ?? null
  if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  const { password: _, ...safeUser } = user
  return NextResponse.json({ user: safeUser })
}
