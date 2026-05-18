'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { inquiryStatusLabel, inquiryStatusColor, formatDate } from '@/lib/utils'
import { Badge } from '@/components/shared/Badge'

const ALL_STATUSES = ['new', 'contacted', 'quoted', 'follow_up', 'reserved', 'closed_won', 'closed_lost']

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  async function load() {
    try {
      const data = await fetch('/api/inquiries').then(r => r.json())
      setInquiries(data)
    } catch {}
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = filter === 'all' ? inquiries : inquiries.filter(i => i.status === filter)

  if (loading) return <div className="space-y-4 animate-pulse">{[...Array(3)].map((_, i) => <div key={i} className="h-20 bg-slate-200 rounded-2xl" />)}</div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inquiries</h1>
          <p className="text-sm text-slate-500 mt-0.5">{inquiries.length} total inquiries</p>
        </div>
      </div>

      {/* Status stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
        {[{ value: 'all', label: 'All', count: inquiries.length },
          ...ALL_STATUSES.map(s => ({ value: s, label: inquiryStatusLabel(s), count: inquiries.filter(i => i.status === s).length }))
        ].map(s => (
          <button key={s.value} onClick={() => setFilter(s.value)}
            className={`p-3 rounded-xl border text-left transition-all ${
              filter === s.value ? 'border-blue-500 bg-blue-50 shadow-sm' : 'border-slate-100 bg-white hover:border-slate-300'
            }`}>
            <p className="text-xs text-slate-500 truncate">{s.label}</p>
            <p className={`text-2xl font-bold mt-0.5 ${filter === s.value ? 'text-blue-600' : 'text-slate-900'}`}>{s.count}</p>
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="space-y-3">
        <AnimatePresence>
          {filtered.map((inq, i) => (
            <motion.div key={inq.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <InquiryCard inquiry={inq} onUpdate={load} />
            </motion.div>
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-400 text-sm bg-white rounded-2xl border border-slate-100">No inquiries in this category</div>
        )}
      </div>
    </div>
  )
}

function InquiryCard({ inquiry, onUpdate }) {
  const [expanded, setExpanded] = useState(false)
  const [notes, setNotes] = useState(inquiry.adminNotes)
  const [status, setStatus] = useState(inquiry.status)
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    await fetch(`/api/inquiries/${inquiry.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, adminNotes: notes }),
    })
    setSaving(false)
    onUpdate()
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-colors"
        onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-10 h-10 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center text-sm font-bold text-slate-600 flex-shrink-0">
            {inquiry.customerName[0]}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">{inquiry.customerName}</p>
            <p className="text-xs text-slate-400 truncate">
              <span className="font-mono">{inquiry.containerNumber}</span> · {inquiry.containerLocation} · {formatDate(inquiry.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0 ml-4">
          <Badge label={inquiryStatusLabel(inquiry.status)} className={inquiryStatusColor(inquiry.status)} />
          <span className="text-slate-300 text-sm">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="border-t border-slate-100 overflow-hidden">
            <div className="p-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Customer info */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Customer Details</h3>
                  <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm">
                    <div className="flex gap-3"><span className="text-slate-400 w-16 flex-shrink-0">Email</span><span className="text-slate-800 font-medium">{inquiry.customerEmail}</span></div>
                    <div className="flex gap-3"><span className="text-slate-400 w-16 flex-shrink-0">Phone</span><span className="text-slate-800">{inquiry.customerPhone || '-'}</span></div>
                    <div className="flex gap-3"><span className="text-slate-400 w-16 flex-shrink-0">Message</span><span className="text-slate-700 leading-relaxed">{inquiry.message}</span></div>
                  </div>
                </div>
                {/* Admin actions */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Manage Inquiry</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">Status</label>
                      <select value={status} onChange={e => setStatus(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50">
                        {ALL_STATUSES.map(s => <option key={s} value={s}>{inquiryStatusLabel(s)}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">Admin Notes</label>
                      <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                        placeholder="Internal notes..."
                        className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 resize-none" />
                    </div>
                    <button onClick={save} disabled={saving}
                      className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm shadow-blue-200">
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
