'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { getSession } from '@/lib/session'
import { inspectionStatusColor, formatDate } from '@/lib/utils'
import { Badge } from '@/components/shared/Badge'

export default function InspectorDashboard() {
  const [inspections, setInspections] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const session = getSession()
    if (!session) return
    fetch(`/api/inspections?inspectorId=${session.id}`)
      .then(r => r.json())
      .then(data => { setInspections(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-slate-200 rounded-xl w-48" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-slate-200 rounded-2xl" />)}
      </div>
      {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-slate-200 rounded-2xl" />)}
    </div>
  )

  const stats = [
    { label: 'Total', value: inspections.length, color: 'bg-white border border-slate-100 shadow-sm', icon: '📋' },
    { label: 'Submitted', value: inspections.filter(i => i.status === 'submitted').length, color: 'bg-yellow-50', icon: '⏳' },
    { label: 'Approved', value: inspections.filter(i => i.status === 'approved').length, color: 'bg-green-50', icon: '✅' },
    { label: 'Rejected', value: inspections.filter(i => i.status === 'rejected').length, color: 'bg-red-50', icon: '❌' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-slate-900">My Inspections</h1>
          <p className="text-sm text-slate-500 mt-0.5">{inspections.length} total inspections</p>
        </motion.div>
        <Link href="/inspector/inspections/new"
          className="inline-flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm shadow-green-200 self-start sm:self-auto">
          + New Inspection
        </Link>
      </div>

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

      {/* Empty state */}
      {inspections.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-5xl mb-3">🔍</div>
          <p className="text-slate-500 font-medium mb-1">No inspections yet</p>
          <p className="text-slate-400 text-sm mb-4">Start your first inspection to get going</p>
          <Link href="/inspector/inspections/new"
            className="inline-flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors">
            Start your first inspection →
          </Link>
        </motion.div>
      )}

      {/* Inspection cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {inspections.map((i, idx) => (
          <motion.div key={i.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-mono font-bold text-slate-900 text-base">{i.containerNumber}</p>
                <p className="text-xs text-slate-400 mt-0.5">{formatDate(i.createdAt)}</p>
              </div>
              <Badge label={i.status.charAt(0).toUpperCase() + i.status.slice(1)} className={inspectionStatusColor(i.status)} />
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500 pt-3 border-t border-slate-50 mb-3">
              <span className="flex items-center gap-1">
                <span>📷</span> {i.photos.length} photo{i.photos.length !== 1 ? 's' : ''}
              </span>
              {i.checklist?.overall && (
                <span className="flex items-center gap-1 capitalize">
                  <span>⭐</span> {i.checklist.overall}
                </span>
              )}
            </div>

            {i.status === 'rejected' && i.adminNotes && (
              <div className="bg-red-50 rounded-xl px-3 py-2 text-xs text-red-700 border border-red-100">
                <p className="font-semibold mb-0.5">Admin feedback:</p>
                {i.adminNotes}
              </div>
            )}
            {i.status === 'approved' && i.adminNotes && (
              <div className="bg-green-50 rounded-xl px-3 py-2 text-xs text-green-700 border border-green-100">
                {i.adminNotes}
              </div>
            )}
            {i.status === 'submitted' && (
              <div className="bg-yellow-50 rounded-xl px-3 py-2 text-xs text-yellow-700 border border-yellow-100">
                Awaiting admin review
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
