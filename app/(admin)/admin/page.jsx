'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { statusLabel, statusColor, inquiryStatusLabel, inquiryStatusColor, formatDate } from '@/lib/utils'
import { Badge } from '@/components/shared/Badge'

function StatCard({ label, value, color, icon, delay }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let start = 0
    const step = Math.max(1, Math.ceil(value / 30))
    const timer = setInterval(() => {
      start += step
      if (start >= value) { setCount(value); clearInterval(timer) }
      else setCount(start)
    }, 40)
    return () => clearInterval(timer)
  }, [value])

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.4 }}
      className={`${color} rounded-2xl p-5 flex items-center gap-4 card-hover`}>
      <div className="w-12 h-12 bg-white/60 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 shadow-sm">{icon}</div>
      <div>
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <p className="text-4xl font-bold text-slate-900 leading-none mt-1">{count}</p>
      </div>
    </motion.div>
  )
}

export default function AdminDashboard() {
  const [containers, setContainers] = useState([])
  const [inspections, setInspections] = useState([])
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/containers').then(r => r.json()),
      fetch('/api/inspections').then(r => r.json()),
      fetch('/api/inquiries').then(r => r.json()),
    ]).then(([c, i, inq]) => { setContainers(c); setInspections(i); setInquiries(inq); setLoading(false) })
    .catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-slate-200 rounded-xl w-48" />
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => <div key={i} className="h-24 bg-slate-200 rounded-2xl" />)}
      </div>
    </div>
  )

  const stats = [
    { label: 'Total Containers', value: containers.length, color: 'bg-white border border-slate-100 shadow-sm', icon: '📦', delay: 0 },
    { label: 'Active Listings', value: containers.filter(c => c.listingStatus === 'listed').length, color: 'bg-emerald-50', icon: '✅', delay: 0.06 },
    { label: 'Pending Review', value: inspections.filter(i => i.status === 'submitted').length, color: 'bg-orange-50', icon: '🔍', delay: 0.12 },
    { label: 'New Inquiries', value: inquiries.filter(i => i.status === 'new').length, color: 'bg-purple-50', icon: '💬', delay: 0.18 },
    { label: 'Sold', value: containers.filter(c => c.status === 'sold').length, color: 'bg-blue-50', icon: '🏷️', delay: 0.24 },
  ]

  const pendingInspections = inspections.filter(i => i.status === 'submitted')

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-0.5">Welcome back — here's what's happening</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Pending alert */}
      {pendingInspections.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
            <p className="font-semibold text-orange-800 text-sm">{pendingInspections.length} inspection{pendingInspections.length > 1 ? 's' : ''} awaiting review</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
            {pendingInspections.map(i => (
              <Link key={i.id} href={`/admin/inspections/${i.id}`}
                className="bg-white rounded-xl px-4 py-3 flex items-center justify-between border border-orange-100 hover:border-orange-300 hover:shadow-sm transition-all group">
                <div>
                  <p className="text-sm font-semibold text-slate-900 font-mono">{i.containerNumber}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{i.inspectorName} · {formatDate(i.submittedAt ?? i.createdAt)}</p>
                </div>
                <span className="text-xs bg-orange-600 text-white px-3 py-1 rounded-lg group-hover:bg-orange-700 transition-colors">Review</span>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Two-column */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Inquiries */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-50 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Recent Inquiries</h2>
            <Link href="/admin/inquiries" className="text-xs text-blue-600 hover:underline font-medium">View all →</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {inquiries.length === 0 && <p className="px-5 py-10 text-sm text-slate-400 text-center">No inquiries yet</p>}
            {inquiries.slice(0, 6).map((inq, i) => (
              <div key={inq.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                    {inq.customerName[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{inq.customerName}</p>
                    <p className="text-xs text-slate-400 truncate">{inq.containerNumber} · {formatDate(inq.createdAt)}</p>
                  </div>
                </div>
                <Badge label={inquiryStatusLabel(inq.status)} className={`${inquiryStatusColor(inq.status)} flex-shrink-0 ml-3`} />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Inventory */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-50 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Container Inventory</h2>
            <Link href="/admin/containers" className="text-xs text-blue-600 hover:underline font-medium">View all →</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {containers.map((c, i) => (
              <div key={c.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-mono font-semibold text-slate-900">{c.containerNumber}</p>
                  <p className="text-xs text-slate-400 truncate">{c.type} · {c.location}</p>
                </div>
                <Badge label={statusLabel(c.status)} className={`${statusColor(c.status)} flex-shrink-0 ml-3`} />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
