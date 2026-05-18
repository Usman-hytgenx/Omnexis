'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { inspectionStatusColor, formatDate } from '@/lib/utils'
import { Badge } from '@/components/shared/Badge'

const CHECKLIST_LABELS = {
  exteriorWalls: 'Exterior Walls', roof: 'Roof', floor: 'Floor', doors: 'Doors',
  locking: 'Locking Mechanism', structural: 'Structural Integrity', rust: 'Rust Level',
  cleanliness: 'Cleanliness', ventilation: 'Ventilation', overall: 'Overall Condition',
}

const RATING_COLOR = {
  excellent: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  good: 'bg-green-100 text-green-800 border-green-200',
  sound: 'bg-green-100 text-green-800 border-green-200',
  functional: 'bg-green-100 text-green-800 border-green-200',
  clean: 'bg-blue-100 text-blue-800 border-blue-200',
  none: 'bg-blue-100 text-blue-800 border-blue-200',
  fair: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  minor: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  minor_issues: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  needs_cleaning: 'bg-orange-100 text-orange-800 border-orange-200',
  needs_service: 'bg-orange-100 text-orange-800 border-orange-200',
  poor: 'bg-red-100 text-red-800 border-red-200',
  moderate: 'bg-red-100 text-red-800 border-red-200',
  severe: 'bg-red-100 text-red-800 border-red-200',
  major_issues: 'bg-red-100 text-red-800 border-red-200',
  broken: 'bg-red-100 text-red-800 border-red-200',
  blocked: 'bg-red-100 text-red-800 border-red-200',
  heavily_soiled: 'bg-red-100 text-red-800 border-red-200',
}

export default function InspectionReview() {
  const { id } = useParams()
  const router = useRouter()
  const [inspection, setInspection] = useState(null)
  const [adminNotes, setAdminNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [activePhoto, setActivePhoto] = useState(0)

  useEffect(() => {
    fetch(`/api/inspections/${id}`).then(r => r.json()).then(data => {
      setInspection(data)
      setAdminNotes(data.adminNotes ?? '')
    })
  }, [id])

  async function handleDecision(decision) {
    setSaving(true)
    await fetch(`/api/inspections/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: decision, adminNotes, reviewedAt: new Date().toISOString() }),
    })
    setSaving(false)
    router.push('/admin/inspections')
  }

  if (!inspection) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Breadcrumb + header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
          <Link href="/admin/inspections" className="hover:text-slate-600 transition-colors">Inspections</Link>
          <span>/</span>
          <span className="text-slate-600 font-mono">{inspection.containerNumber}</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Inspection Review</h1>
            <p className="text-slate-500 text-sm mt-0.5 font-mono">{inspection.containerNumber}</p>
          </div>
          <Badge
            label={inspection.status.charAt(0).toUpperCase() + inspection.status.slice(1)}
            className={`${inspectionStatusColor(inspection.status)} text-sm px-3 py-1`}
          />
        </div>
      </div>

      {/* Top 3-col info */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Inspector', value: inspection.inspectorName },
          { label: 'Submitted', value: inspection.submittedAt ? formatDate(inspection.submittedAt) : 'Draft' },
          { label: 'Photos', value: `${inspection.photos.length} uploaded` },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
            <p className="text-xs text-slate-400 font-medium">{s.label}</p>
            <p className="text-base font-semibold text-slate-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: checklist + photos + notes */}
        <div className="xl:col-span-2 space-y-6">
          {/* Checklist */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Inspection Checklist</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
              {Object.entries(inspection.checklist).map(([key, value]) => (
                <div key={key} className={`rounded-xl p-3 border ${RATING_COLOR[value] ?? 'bg-slate-50 border-slate-100 text-slate-700'}`}>
                  <p className="text-xs opacity-70 mb-1">{CHECKLIST_LABELS[key] ?? key}</p>
                  <p className="text-sm font-bold capitalize">{value.replace(/_/g, ' ')}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Condition notes */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="font-semibold text-slate-900 mb-3">Inspector Notes</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{inspection.conditionNotes || 'No notes provided.'}</p>
          </motion.div>

          {/* Photos */}
          {inspection.photos.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h2 className="font-semibold text-slate-900 mb-4">Photos ({inspection.photos.length})</h2>
              <div className="space-y-3">
                <img src={inspection.photos[activePhoto]} alt="" className="w-full h-72 object-cover rounded-xl border border-slate-100" />
                {inspection.photos.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {inspection.photos.map((p, idx) => (
                      <img key={idx} src={p} onClick={() => setActivePhoto(idx)} alt=""
                        className={`h-16 w-24 flex-shrink-0 object-cover rounded-lg cursor-pointer border-2 transition-all ${activePhoto === idx ? 'border-blue-500 shadow-md' : 'border-slate-100'}`} />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right: decision panel */}
        <div>
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sticky top-6">
            {inspection.status === 'submitted' ? (
              <>
                <h2 className="font-semibold text-slate-900 mb-4">Admin Decision</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">Internal Notes</label>
                    <textarea value={adminNotes} onChange={e => setAdminNotes(e.target.value)} rows={5}
                      placeholder="Add review notes..."
                      className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 resize-none" />
                  </div>
                  <button onClick={() => handleDecision('approved')} disabled={saving}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-xl text-sm font-bold hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 shadow-md shadow-green-200">
                    {saving ? 'Processing...' : '✓ Approve — Move to Listing'}
                  </button>
                  <button onClick={() => handleDecision('rejected')} disabled={saving}
                    className="w-full border-2 border-red-200 text-red-600 py-3 rounded-xl text-sm font-bold hover:bg-red-50 transition-all disabled:opacity-50">
                    ✕ Reject Inspection
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="font-semibold text-slate-900 mb-3">Decision Record</h2>
                {inspection.reviewedAt && (
                  <p className="text-xs text-slate-400 mb-3">Reviewed {formatDate(inspection.reviewedAt)}</p>
                )}
                {inspection.adminNotes && (
                  <div className="bg-slate-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-slate-500 mb-1">Admin Notes</p>
                    <p className="text-sm text-slate-700">{inspection.adminNotes}</p>
                  </div>
                )}
                <Link href="/admin/inspections" className="mt-4 block text-center text-sm text-blue-600 hover:underline">← Back to inspections</Link>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
