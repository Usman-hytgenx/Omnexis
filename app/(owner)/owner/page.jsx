'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getSession } from '@/lib/session'
import { statusLabel, statusColor, conditionLabel, conditionColor, inquiryStatusLabel, inquiryStatusColor, formatCurrency, formatDate } from '@/lib/utils'
import { Badge } from '@/components/shared/Badge'

export default function OwnerPortal() {
  const [containers, setContainers] = useState([])
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    const session = getSession()
    if (!session?.ownerId) return
    Promise.all([
      fetch(`/api/containers?ownerId=${session.ownerId}`).then(r => r.json()),
      fetch('/api/inquiries').then(r => r.json()),
    ]).then(([c, inq]) => {
      setContainers(c)
      setInquiries(inq.filter(i => c.some(con => con.id === i.containerId)))
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-slate-200 rounded-xl w-48" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-slate-200 rounded-2xl" />)}
      </div>
      <div className="h-64 bg-slate-200 rounded-2xl" />
    </div>
  )

  const stats = [
    { label: 'Total Containers', value: containers.length, color: 'bg-white border border-slate-100 shadow-sm', icon: '📦' },
    { label: 'Active Listings', value: containers.filter(c => c.listingStatus === 'listed').length, color: 'bg-emerald-50', icon: '✅' },
    { label: 'Available', value: containers.filter(c => c.availabilityStatus === 'available').length, color: 'bg-blue-50', icon: '🟢' },
    { label: 'Inquiries', value: inquiries.length, color: 'bg-purple-50', icon: '💬' },
  ]

  const selectedContainer = selected ? containers.find(c => c.id === selected) : null
  const selectedInquiries = selected ? inquiries.filter(i => i.containerId === selected) : []

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900">Owner Portal</h1>
        <p className="text-sm text-slate-500 mt-0.5">Track your container inventory and listing activity</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className={`${s.color} rounded-2xl p-5 flex items-center gap-3`}>
            <span className="text-2xl">{s.icon}</span>
            <div>
              <p className="text-xs text-slate-500 font-medium">{s.label}</p>
              <p className="text-3xl font-bold text-slate-900 leading-none mt-0.5">{s.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Container cards (mobile) / table (desktop) */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">My Containers</h2>
            <p className="text-xs text-slate-400 mt-0.5">Tap a row to view inquiries</p>
          </div>
          {selected && (
            <button onClick={() => setSelected(null)} className="text-xs text-slate-400 hover:text-slate-600 border border-slate-200 px-3 py-1 rounded-lg">
              Clear
            </button>
          )}
        </div>

        {/* Mobile cards */}
        <div className="sm:hidden divide-y divide-slate-50">
          {containers.length === 0 && <p className="px-5 py-10 text-center text-sm text-slate-400">No containers assigned</p>}
          {containers.map(c => {
            const cInq = inquiries.filter(i => i.containerId === c.id)
            const isSelected = selected === c.id
            return (
              <div key={c.id} onClick={() => setSelected(isSelected ? null : c.id)}
                className={`px-5 py-4 cursor-pointer transition-colors ${isSelected ? 'bg-purple-50' : 'hover:bg-slate-50'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-mono font-bold text-slate-900 text-sm">{c.containerNumber}</p>
                      {cInq.length > 0 && (
                        <span className="w-5 h-5 bg-purple-500 text-white text-xs font-bold rounded-full flex items-center justify-center">{cInq.length}</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{c.type} · {c.location}</p>
                  </div>
                  <Badge label={statusLabel(c.status)} className={statusColor(c.status)} />
                </div>
                <div className="flex items-center justify-between">
                  <Badge label={conditionLabel(c.condition)} className={conditionColor(c.condition)} />
                  <span className="text-sm font-semibold text-slate-900">{c.retailPrice ? formatCurrency(c.retailPrice) : <span className="text-slate-400 text-xs">Quote only</span>}</span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Desktop table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                {['Container', 'Type', 'Location', 'Condition', 'Status', 'Price'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {containers.length === 0 && (
                <tr><td colSpan={6} className="text-center py-12 text-sm text-slate-400">No containers assigned</td></tr>
              )}
              {containers.map(c => {
                const cInq = inquiries.filter(i => i.containerId === c.id)
                const isSelected = selected === c.id
                return (
                  <tr key={c.id} onClick={() => setSelected(isSelected ? null : c.id)}
                    className={`cursor-pointer transition-colors ${isSelected ? 'bg-purple-50' : 'hover:bg-slate-50/70'}`}>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <p className="font-mono font-bold text-xs text-slate-900">{c.containerNumber}</p>
                        {cInq.length > 0 && (
                          <span className="w-4 h-4 bg-purple-500 text-white text-xs font-bold rounded-full flex items-center justify-center">{cInq.length}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{c.type}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{c.location}</td>
                    <td className="px-4 py-3.5"><Badge label={conditionLabel(c.condition)} className={conditionColor(c.condition)} /></td>
                    <td className="px-4 py-3.5"><Badge label={statusLabel(c.status)} className={statusColor(c.status)} /></td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-900">{c.retailPrice ? formatCurrency(c.retailPrice) : <span className="text-slate-400">-</span>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Inquiries panel — shown when a container is selected */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-50">
              <h2 className="font-semibold text-slate-900">
                Inquiries for <span className="font-mono text-blue-600">{selectedContainer?.containerNumber}</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">{selectedInquiries.length} inquiry{selectedInquiries.length !== 1 ? 's' : ''}</p>
            </div>
            <div className="divide-y divide-slate-50">
              {selectedInquiries.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <p className="text-slate-400 text-sm">No inquiries for this container yet</p>
                </div>
              ) : (
                selectedInquiries.map((inq, i) => (
                  <motion.div key={inq.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="px-5 py-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 bg-purple-100 rounded-full flex items-center justify-center text-sm font-bold text-purple-700 flex-shrink-0">
                          {inq.customerName[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{inq.customerName}</p>
                          <p className="text-xs text-slate-400">{formatDate(inq.createdAt)}</p>
                        </div>
                      </div>
                      <Badge label={inquiryStatusLabel(inq.status)} className={`${inquiryStatusColor(inq.status)} flex-shrink-0`} />
                    </div>
                    {inq.message && (
                      <p className="text-xs text-slate-500 ml-12 leading-relaxed line-clamp-2">{inq.message}</p>
                    )}
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
