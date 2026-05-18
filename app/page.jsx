'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { conditionLabel, conditionColor, formatCurrency } from '@/lib/utils'
import { Badge } from '@/components/shared/Badge'

const TYPES = [
  { value: '', label: 'All Types' },
  { value: '20ft', label: '20ft Standard' },
  { value: '40ft', label: '40ft Standard' },
  { value: '40ft_hc', label: '40ft High Cube' },
  { value: '45ft', label: '45ft' },
]
const CONDITIONS = [
  { value: '', label: 'All Conditions' },
  { value: 'new', label: 'New' },
  { value: 'like_new', label: 'Like New' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
]
const LOCATIONS = ['All Locations', 'Los Angeles, CA', 'Houston, TX', 'Miami, FL', 'Seattle, WA', 'Chicago, IL']

function AnimatedCounter({ target }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let start = 0
    const step = target / 40
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 30)
    return () => clearInterval(timer)
  }, [target])
  return <span>{count}</span>
}

export default function MarketplacePage() {
  const [containers, setContainers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ location: '', type: '', condition: '', search: '' })
  const [heroVisible, setHeroVisible] = useState(false)

  useEffect(() => {
    setHeroVisible(true)
    fetch('/api/containers?listingStatus=listed')
      .then(r => r.json())
      .then(data => { setContainers(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const filtered = containers.filter(c => {
    if (filters.location && c.location !== filters.location) return false
    if (filters.type && c.type !== filters.type) return false
    if (filters.condition && c.condition !== filters.condition) return false
    if (filters.search && !c.containerNumber.toLowerCase().includes(filters.search.toLowerCase()) && !c.location.toLowerCase().includes(filters.search.toLowerCase())) return false
    return true
  })

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-md shadow-blue-200">
              <span className="text-white font-bold text-base">O</span>
            </div>
            <div>
              <span className="font-bold text-slate-900 text-lg leading-none">Omnexis</span>
              <span className="text-blue-600 font-bold text-lg leading-none"> Global</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:block text-xs text-slate-500 bg-green-50 text-green-700 px-3 py-1 rounded-full border border-green-200 font-medium">
              Verified Marketplace
            </span>
            <Link href="/login" className="bg-blue-600 text-white text-sm px-4 py-2 rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 pt-24 pb-20 overflow-hidden">
        {/* Animated background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl animate-float" style={{ animationDelay: '1s' }} />
        </div>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />

        <div className="relative max-w-5xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: heroVisible ? 1 : 0, y: heroVisible ? 0 : 30 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-medium px-4 py-1.5 rounded-full mb-6">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              Verified Container Marketplace
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 leading-tight tracking-tight">
              Buy Containers{' '}
              <span className="shimmer-text">You Can Trust</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10">
              Every container is physically inspected, graded, and verified by certified inspectors before listing. No surprises after delivery.
            </p>
          </motion.div>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: heroVisible ? 1 : 0, y: heroVisible ? 0 : 20 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="max-w-2xl mx-auto"
          >
            <div className="relative">
              <input
                value={filters.search}
                onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
                placeholder="Search by container number or location..."
                className="w-full px-6 py-4 rounded-2xl text-slate-900 text-sm focus:outline-none shadow-2xl pr-32 bg-white placeholder-slate-400"
              />
              <button className="absolute right-2 top-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-sm font-medium transition-colors">
                Search
              </button>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: heroVisible ? 1 : 0, y: heroVisible ? 0 : 20 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="flex items-center justify-center gap-12 mt-12"
          >
            {[
              { value: containers.length || 5, label: 'Verified Containers' },
              { value: 4, label: 'US Locations' },
              { value: 100, label: '% Inspection Rate' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl font-bold text-white">
                  <AnimatedCounter target={s.value} />
                  {s.label.includes('%') ? '' : '+'}
                </div>
                <div className="text-slate-400 text-xs mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Trust badges */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center justify-center gap-8 text-xs text-slate-500 font-medium">
            {['Certified Field Inspections', 'Photo Documentation', 'Condition Graded', 'Transparent Pricing', 'Secure Inquiry Workflow'].map((t, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-100 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                </div>
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div className="flex-1 min-w-[200px]">
            <h2 className="text-xl font-bold text-slate-900">Available Containers</h2>
            <p className="text-sm text-slate-500">{filtered.length} container{filtered.length !== 1 ? 's' : ''} available now</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { value: filters.type, options: TYPES, key: 'type' },
              { value: filters.condition, options: CONDITIONS, key: 'condition' },
            ].map(f => (
              <select
                key={f.key}
                value={f.value}
                onChange={e => setFilters(prev => ({ ...prev, [f.key]: e.target.value }))}
                className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 shadow-sm"
              >
                {f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ))}
            <select
              value={filters.location}
              onChange={e => setFilters(f => ({ ...f, location: e.target.value === 'All Locations' ? '' : e.target.value }))}
              className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 shadow-sm"
            >
              {LOCATIONS.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
        </div>

        {/* Cards Grid */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
                <div className="skeleton h-52 w-full" />
                <div className="p-5 space-y-3">
                  <div className="skeleton h-4 w-32" />
                  <div className="skeleton h-3 w-20" />
                  <div className="skeleton h-3 w-28" />
                </div>
              </div>
            ))}
          </div>
        )}

        <AnimatePresence>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((c, i) => (
              <Link
                key={c.id}
                href={`/containers/${c.id}`}
                className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm card-hover block"
              >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
              >
                {/* Image */}
                <div className="relative h-52 bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                  {c.photos.length > 0 ? (
                    <img src={c.photos[0]} alt={c.containerNumber} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <div className="text-6xl mb-2 opacity-30">📦</div>
                      <p className="text-xs text-slate-400">No photos yet</p>
                    </div>
                  )}
                  {/* Verified badge overlay */}
                  <div className="absolute top-3 left-3">
                    <div className="bg-green-500 text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md">
                      <span className="w-1.5 h-1.5 bg-white rounded-full" />
                      Verified
                    </div>
                  </div>
                  {/* Availability */}
                  {c.availabilityStatus === 'reserved' && (
                    <div className="absolute top-3 right-3">
                      <div className="bg-amber-500 text-white text-xs font-medium px-2.5 py-1 rounded-full shadow-md">Reserved</div>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-mono font-bold text-slate-900 text-base">{c.containerNumber}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{c.type} &middot; {c.height}</p>
                    </div>
                    <Badge label={conditionLabel(c.condition)} className={conditionColor(c.condition)} />
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {c.location}
                  </div>

                  {c.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">{c.description}</p>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div>
                      <p className="text-xs text-slate-400">Asking Price</p>
                      <p className="text-xl font-bold text-slate-900">
                        {c.retailPrice ? formatCurrency(c.retailPrice) : 'Quote Only'}
                      </p>
                    </div>
                    <div className="bg-blue-50 group-hover:bg-blue-600 text-blue-600 group-hover:text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all duration-200">
                      View Details
                    </div>
                  </div>
                </div>
              </motion.div>
              </Link>
            ))}
          </div>
        </AnimatePresence>

        {!loading && filtered.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-slate-500 text-sm">No containers match your filters</p>
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 mt-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">O</span>
            </div>
            <span className="text-white font-bold">Omnexis Global</span>
          </div>
          <p className="text-xs text-slate-500">Trusted Infrastructure for the Secondary Container Market</p>
        </div>
      </footer>
    </div>
  )
}
