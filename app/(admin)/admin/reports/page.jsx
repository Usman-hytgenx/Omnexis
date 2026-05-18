'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { statusLabel, statusColor, formatCurrency } from '@/lib/utils'

function Bar({ value, max, color = 'bg-blue-500' }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-slate-100 rounded-full h-2.5 overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`h-full rounded-full ${color}`} />
      </div>
      <span className="text-xs font-semibold text-slate-700 w-6 text-right">{value}</span>
    </div>
  )
}

const STATUS_PIPELINE = ['draft', 'inspection_pending', 'admin_review', 'approved', 'listed', 'inquiry_received', 'reserved', 'sold']
const STATUS_BAR_COLOR = {
  draft: 'bg-slate-400', inspection_pending: 'bg-yellow-400', admin_review: 'bg-orange-400',
  approved: 'bg-green-400', listed: 'bg-emerald-500', inquiry_received: 'bg-purple-500',
  reserved: 'bg-indigo-500', sold: 'bg-gray-600',
}

export default function AdminReports() {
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
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-slate-200 rounded-xl w-48" />
      <div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-slate-200 rounded-2xl" />)}</div>
      <div className="grid grid-cols-2 gap-6">{[...Array(4)].map((_, i) => <div key={i} className="h-48 bg-slate-200 rounded-2xl" />)}</div>
    </div>
  )

  const sold = containers.filter(c => c.status === 'sold')
  const listed = containers.filter(c => c.listingStatus === 'listed')
  const openInquiries = inquiries.filter(i => !['closed_won', 'closed_lost'].includes(i.status))
  const revenue = sold.reduce((sum, c) => sum + (c.retailPrice || 0), 0)

  // By owner
  const ownerMap = {}
  containers.forEach(c => { ownerMap[c.ownerName] = (ownerMap[c.ownerName] || 0) + 1 })
  const byOwner = Object.entries(ownerMap).sort((a, b) => b[1] - a[1])

  // By location
  const locMap = {}
  containers.forEach(c => { locMap[c.location] = (locMap[c.location] || 0) + 1 })
  const byLocation = Object.entries(locMap).sort((a, b) => b[1] - a[1])

  // By status
  const statusMap = {}
  containers.forEach(c => { statusMap[c.status] = (statusMap[c.status] || 0) + 1 })

  // Inquiry funnel
  const inquiryStatuses = ['new', 'contacted', 'quoted', 'follow_up', 'reserved', 'closed_won', 'closed_lost']
  const inquiryLabels = { new: 'New', contacted: 'Contacted', quoted: 'Quoted', follow_up: 'Follow-up', reserved: 'Reserved', closed_won: 'Closed Won', closed_lost: 'Closed Lost' }
  const inquiryMap = {}
  inquiries.forEach(i => { inquiryMap[i.status] = (inquiryMap[i.status] || 0) + 1 })

  const kpis = [
    { label: 'Total Containers', value: containers.length, sub: `${sold.length} sold`, color: 'bg-white border border-slate-100 shadow-sm' },
    { label: 'Active Listings', value: listed.length, sub: `${Math.round((listed.length / (containers.length || 1)) * 100)}% of inventory`, color: 'bg-emerald-50' },
    { label: 'Open Inquiries', value: openInquiries.length, sub: `${inquiries.filter(i => i.status === 'new').length} new`, color: 'bg-purple-50' },
    { label: 'Sold Revenue', value: formatCurrency(revenue), sub: `${sold.length} units`, color: 'bg-blue-50', text: true },
  ]

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <p className="text-sm text-slate-500 mt-0.5">Platform overview and inventory analytics</p>
      </motion.div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className={`${k.color} rounded-2xl p-5`}>
            <p className="text-xs text-slate-500 font-medium">{k.label}</p>
            <p className={`font-bold text-slate-900 mt-1 ${k.text ? 'text-2xl' : 'text-4xl'}`}>{k.value}</p>
            <p className="text-xs text-slate-400 mt-1">{k.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Container pipeline */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h2 className="font-semibold text-slate-900 mb-5">Container Pipeline</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
          {STATUS_PIPELINE.map(s => {
            const count = statusMap[s] || 0
            const pct = containers.length > 0 ? Math.round((count / containers.length) * 100) : 0
            return (
              <div key={s} className="text-center">
                <div className="relative h-20 bg-slate-50 rounded-xl flex items-end overflow-hidden mb-2">
                  <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(pct, count > 0 ? 10 : 0)}%` }}
                    transition={{ duration: 0.7, delay: 0.3 }}
                    className={`w-full ${STATUS_BAR_COLOR[s] ?? 'bg-slate-400'} rounded-t-lg`} />
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-xl font-bold text-slate-800">{count}</span>
                </div>
                <p className="text-xs text-slate-500 leading-tight">{statusLabel(s)}</p>
              </div>
            )
          })}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* By Owner */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-semibold text-slate-900 mb-5">Containers by Owner</h2>
          <div className="space-y-4">
            {byOwner.length === 0 && <p className="text-sm text-slate-400">No data</p>}
            {byOwner.map(([owner, count]) => (
              <div key={owner}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-slate-700 font-medium truncate">{owner}</span>
                  <span className="text-xs text-slate-400 ml-2 flex-shrink-0">{Math.round((count / containers.length) * 100)}%</span>
                </div>
                <Bar value={count} max={containers.length} color="bg-blue-500" />
              </div>
            ))}
          </div>
        </motion.div>

        {/* By Location */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-semibold text-slate-900 mb-5">Containers by Location</h2>
          <div className="space-y-4">
            {byLocation.length === 0 && <p className="text-sm text-slate-400">No data</p>}
            {byLocation.map(([loc, count]) => (
              <div key={loc}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-slate-700 font-medium truncate">{loc}</span>
                  <span className="text-xs text-slate-400 ml-2 flex-shrink-0">{Math.round((count / containers.length) * 100)}%</span>
                </div>
                <Bar value={count} max={containers.length} color="bg-emerald-500" />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Inspection summary */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-semibold text-slate-900 mb-5">Inspection Summary</h2>
          <div className="space-y-4">
            {[
              { label: 'Total Inspections', value: inspections.length, color: 'bg-slate-400' },
              { label: 'Submitted / Pending', value: inspections.filter(i => i.status === 'submitted').length, color: 'bg-yellow-400' },
              { label: 'Approved', value: inspections.filter(i => i.status === 'approved').length, color: 'bg-green-500' },
              { label: 'Rejected', value: inspections.filter(i => i.status === 'rejected').length, color: 'bg-red-400' },
              { label: 'Draft', value: inspections.filter(i => i.status === 'draft').length, color: 'bg-slate-300' },
            ].map(s => (
              <div key={s.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-slate-700">{s.label}</span>
                </div>
                <Bar value={s.value} max={Math.max(inspections.length, 1)} color={s.color} />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Inquiry funnel */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-semibold text-slate-900 mb-5">Inquiry Funnel</h2>
          <div className="space-y-4">
            {inquiries.length === 0 && <p className="text-sm text-slate-400">No inquiries yet</p>}
            {inquiryStatuses.map(s => {
              const count = inquiryMap[s] || 0
              const colors = { new: 'bg-blue-400', contacted: 'bg-yellow-400', quoted: 'bg-purple-400', follow_up: 'bg-orange-400', reserved: 'bg-indigo-400', closed_won: 'bg-green-500', closed_lost: 'bg-red-400' }
              return (
                <div key={s}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-slate-700">{inquiryLabels[s]}</span>
                  </div>
                  <Bar value={count} max={Math.max(inquiries.length, 1)} color={colors[s]} />
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
