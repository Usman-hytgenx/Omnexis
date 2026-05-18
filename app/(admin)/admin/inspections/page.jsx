'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { inspectionStatusColor, formatDate } from '@/lib/utils'
import { Badge } from '@/components/shared/Badge'

export default function AdminInspections() {
  const [inspections, setInspections] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/inspections').then(r => r.json()).then(data => { setInspections(data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="space-y-4 animate-pulse">{[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-slate-200 rounded-2xl" />)}</div>

  const pending = inspections.filter(i => i.status === 'submitted')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Inspections</h1>
        <p className="text-sm text-slate-500 mt-0.5">{inspections.length} total · {pending.length} pending review</p>
      </div>

      {pending.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
            <p className="text-sm font-semibold text-orange-800">{pending.length} inspection{pending.length > 1 ? 's' : ''} need your review</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
            {pending.map(i => (
              <Link key={i.id} href={`/admin/inspections/${i.id}`}
                className="bg-white rounded-xl px-4 py-3 flex items-center justify-between border border-orange-100 hover:border-orange-300 hover:shadow-sm transition-all group">
                <div>
                  <p className="text-sm font-mono font-bold text-slate-900">{i.containerNumber}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{i.inspectorName} · {formatDate(i.submittedAt ?? i.createdAt)}</p>
                </div>
                <span className="text-xs bg-orange-600 text-white px-3 py-1.5 rounded-lg font-medium group-hover:bg-orange-700 transition-colors">Review</span>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50">
          <h2 className="font-semibold text-slate-900">All Inspections</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                {['Container', 'Inspector', 'Submitted', 'Photos', 'Status', 'Action'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {inspections.map((i, idx) => (
                <motion.tr key={i.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.03 }}
                  className="hover:bg-blue-50/20 transition-colors">
                  <td className="px-5 py-3.5 font-mono font-bold text-slate-900 text-xs">{i.containerNumber}</td>
                  <td className="px-5 py-3.5 text-slate-600 text-sm">{i.inspectorName}</td>
                  <td className="px-5 py-3.5 text-slate-500 text-xs">{i.submittedAt ? formatDate(i.submittedAt) : <span className="text-slate-300">-</span>}</td>
                  <td className="px-5 py-3.5 text-slate-600 text-sm">{i.photos.length}</td>
                  <td className="px-5 py-3.5">
                    <Badge label={i.status.charAt(0).toUpperCase() + i.status.slice(1)} className={inspectionStatusColor(i.status)} />
                  </td>
                  <td className="px-5 py-3.5">
                    <Link href={`/admin/inspections/${i.id}`}
                      className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline">View →</Link>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
