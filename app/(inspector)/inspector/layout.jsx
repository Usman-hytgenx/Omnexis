'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { getSession, clearSession } from '@/lib/session'

const NAV = [
  { href: '/inspector', label: 'My Inspections', icon: '🔍' },
  { href: '/inspector/inspections/new', label: 'New Inspection', icon: '➕' },
]

function Sidebar({ name, onClose }) {
  const pathname = usePathname()
  const router = useRouter()

  function logout() {
    clearSession()
    router.push('/login')
  }

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white">
      <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center shadow-md">
            <span className="text-white font-bold text-sm">O</span>
          </div>
          <div>
            <p className="font-bold text-sm text-white leading-none">Omnexis</p>
            <p className="text-xs text-slate-400 leading-none mt-0.5">Inspector Portal</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-slate-400 hover:text-white lg:hidden">✕</button>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(item => {
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href} onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-green-600 text-white shadow-lg shadow-green-900/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}>
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
              {isActive && <div className="ml-auto w-1.5 h-1.5 bg-green-300 rounded-full" />}
            </Link>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-800">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            {name ? name[0] : 'I'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{name}</p>
            <p className="text-xs text-slate-400">Inspector</p>
          </div>
        </div>
        <button onClick={logout}
          className="w-full text-xs text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 py-2 rounded-lg transition-colors font-medium">
          Sign out
        </button>
      </div>
    </div>
  )
}

export default function InspectorLayout({ children }) {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [name, setName] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const session = getSession()
    if (!session || session.role !== 'inspector') { router.replace('/login'); return }
    setName(session.name)
    setReady(true)
  }, [router])

  if (!ready) return (
    <div className="flex h-screen bg-slate-100">
      <div className="hidden lg:flex lg:w-60 bg-slate-900 flex-col">
        <div className="px-5 py-5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-green-700 rounded-lg" />
            <div className="space-y-1.5"><div className="h-3 w-20 bg-slate-700 rounded" /><div className="h-2 w-14 bg-slate-800 rounded" /></div>
          </div>
        </div>
        <div className="flex-1 px-3 py-4 space-y-1">
          {[...Array(2)].map((_, i) => <div key={i} className="h-9 bg-slate-800 rounded-xl animate-pulse" />)}
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Loading...</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-60 lg:flex-col lg:flex-shrink-0">
        <Sidebar name={name} />
      </div>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-64 z-50 lg:hidden">
              <Sidebar name={name} onClose={() => setSidebarOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-green-600 rounded-md flex items-center justify-center">
              <span className="text-white font-bold text-xs">O</span>
            </div>
            <span className="font-bold text-slate-900 text-sm">Inspector Portal</span>
          </div>
          <div className="w-9" />
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8 max-w-screen-2xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
