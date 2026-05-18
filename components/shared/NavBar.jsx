'use client'
import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { clearSession } from '@/lib/session'

const ROLE_CONFIG = {
  admin:     { color: 'text-blue-700',   bg: 'bg-blue-50 border-blue-200',   dot: 'bg-blue-500' },
  inspector: { color: 'text-green-700',  bg: 'bg-green-50 border-green-200', dot: 'bg-green-500' },
  owner:     { color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200', dot: 'bg-purple-500' },
  buyer:     { color: 'text-slate-700',  bg: 'bg-slate-50 border-slate-200', dot: 'bg-slate-500' },
}

export function NavBar({ name, role, links }) {
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const cfg = ROLE_CONFIG[role]

  function logout() { clearSession(); router.push('/login') }

  return (
    <>
      <nav className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center shadow-sm">
                  <span className="text-white font-bold text-sm">O</span>
                </div>
                <span className="font-bold text-slate-900 hidden sm:block">
                  Omnexis <span className="text-blue-600">Global</span>
                </span>
              </div>
              {/* Desktop links */}
              <div className="hidden md:flex items-center gap-1">
                {links.map(l => {
                  const active = pathname === l.href
                  return (
                    <Link key={l.href} href={l.href}
                      className={`px-3.5 py-2 text-sm font-medium rounded-xl transition-colors ${
                        active ? 'text-blue-600 bg-blue-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}>
                      {l.label}
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
              <div className={`hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${cfg.bg} ${cfg.color}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                <span className="capitalize">{role}</span>
                <span className="text-slate-400 hidden lg:inline">· {name}</span>
              </div>
              <button onClick={logout}
                className="hidden sm:block text-sm text-slate-500 hover:text-slate-900 px-3 py-1.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors font-medium">
                Sign out
              </button>
              {/* Mobile hamburger */}
              <button onClick={() => setOpen(o => !o)}
                className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={open ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-slate-100 bg-white overflow-hidden">
              <div className="px-4 py-3 space-y-1">
                {links.map(l => (
                  <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
                    className={`flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      pathname === l.href ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'
                    }`}>
                    {l.label}
                  </Link>
                ))}
                <div className="pt-2 border-t border-slate-100 mt-2">
                  <div className="flex items-center justify-between px-3 py-2">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{name}</p>
                      <p className="text-xs text-slate-400 capitalize">{role}</p>
                    </div>
                    <button onClick={logout} className="text-sm text-red-500 font-medium">Sign out</button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  )
}
