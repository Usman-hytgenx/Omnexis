'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { conditionLabel, conditionColor, formatCurrency, formatDate } from '@/lib/utils'
import { Badge } from '@/components/shared/Badge'

export default function ContainerDetailPage() {
  const { id } = useParams()
  const [container, setContainer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [activePhoto, setActivePhoto] = useState(0)

  useEffect(() => {
    fetch(`/api/containers/${id}`).then(r => r.json()).then(data => {
      setContainer(data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [id])

  async function handleInquiry(e) {
    e.preventDefault()
    if (!container) return
    setSubmitting(true)
    await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        containerId: container.id,
        containerNumber: container.containerNumber,
        containerLocation: container.location,
        customerName: form.name,
        customerEmail: form.email,
        customerPhone: form.phone,
        message: form.message,
      }),
    })
    setSubmitting(false)
    setSubmitted(true)
  }

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm">Loading container details...</p>
      </div>
    </div>
  )
  if (!container) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-slate-400">Container not found</p>
    </div>
  )

  const specs = [
    { label: 'Container Type', value: container.type },
    { label: 'Height', value: container.height },
    { label: 'Location', value: container.location },
    { label: 'Availability', value: container.availabilityStatus.replace('_', ' ') },
    ...(container.inspectionDate ? [{ label: 'Inspection Date', value: formatDate(container.inspectionDate) }] : []),
    { label: 'Owner', value: container.ownerName },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm">O</span>
            </div>
            <span className="font-bold text-slate-900">Omnexis <span className="text-blue-600">Global</span></span>
          </Link>
          <Link href="/" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Marketplace
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left: Photos + Details */}
          <div className="lg:col-span-2 space-y-6">

            {/* Photo Gallery */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
              <div className="relative">
                {container.photos.length > 0 ? (
                  <img src={container.photos[activePhoto]} alt="" className="w-full h-80 object-cover" />
                ) : (
                  <div className="h-80 bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center">
                    <div className="text-6xl mb-3 opacity-30">📦</div>
                    <p className="text-slate-400 text-sm">No photos available</p>
                  </div>
                )}
                {/* Verified overlay */}
                <div className="absolute top-4 left-4 bg-green-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Omnexis Verified
                </div>
              </div>
              {container.photos.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto">
                  {container.photos.map((p, idx) => (
                    <motion.img key={idx} src={p} onClick={() => setActivePhoto(idx)} alt=""
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      className={`h-16 w-24 object-cover rounded-xl cursor-pointer border-2 transition-colors flex-shrink-0 ${activePhoto === idx ? 'border-blue-500' : 'border-slate-100'}`}
                    />
                  ))}
                </div>
              )}
            </motion.div>

            {/* Container Header */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 font-mono">{container.containerNumber}</h1>
                  <p className="text-slate-500 mt-1">{container.type} &middot; {container.height} &middot; {container.location}</p>
                </div>
                <Badge label={conditionLabel(container.condition)} className={conditionColor(container.condition)} />
              </div>

              {/* Specs grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {specs.map(s => (
                  <div key={s.label} className="bg-slate-50 rounded-xl p-3">
                    <p className="text-xs text-slate-400 mb-1">{s.label}</p>
                    <p className="text-sm font-semibold text-slate-800 capitalize">{s.value}</p>
                  </div>
                ))}
              </div>

              {container.description && (
                <div className="mt-5 pt-5 border-t border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-700 mb-2">Description</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{container.description}</p>
                </div>
              )}
            </motion.div>

            {/* Trust section */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="grid grid-cols-3 gap-4">
              {[
                { icon: '🔍', title: 'Physically Inspected', desc: 'Certified field inspector verified' },
                { icon: '📸', title: 'Photo Documented', desc: 'Real photos, no stock images' },
                { icon: '📋', title: 'Condition Graded', desc: 'Standardized grading system' },
              ].map((t, i) => (
                <div key={i} className="bg-white border border-slate-100 rounded-2xl p-4 text-center shadow-sm">
                  <div className="text-2xl mb-2">{t.icon}</div>
                  <p className="text-xs font-semibold text-slate-800">{t.title}</p>
                  <p className="text-xs text-slate-400 mt-1">{t.desc}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Price + Inquiry */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sticky top-20">
              <div className="mb-5">
                <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Asking Price</p>
                <p className="text-4xl font-bold text-slate-900 mt-1">
                  {container.retailPrice ? formatCurrency(container.retailPrice) : 'Request Quote'}
                </p>
                {container.availabilityStatus === 'available' && (
                  <div className="flex items-center gap-1.5 mt-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-xs text-green-600 font-medium">Available Now</span>
                  </div>
                )}
                {container.availabilityStatus === 'reserved' && (
                  <div className="flex items-center gap-1.5 mt-2">
                    <span className="w-2 h-2 bg-amber-500 rounded-full" />
                    <span className="text-xs text-amber-600 font-medium">Currently Reserved</span>
                  </div>
                )}
              </div>

              {submitted ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6 text-center">
                  <div className="text-4xl mb-3">✅</div>
                  <p className="text-green-800 font-semibold">Inquiry Submitted!</p>
                  <p className="text-green-600 text-xs mt-2 leading-relaxed">Our team will review your request and contact you within 24 hours.</p>
                </motion.div>
              ) : !showForm ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowForm(true)}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3.5 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg shadow-blue-200 text-sm"
                >
                  Request Quote / Inquiry
                </motion.button>
              ) : (
                <motion.form onSubmit={handleInquiry} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                  <h3 className="font-semibold text-slate-900 text-sm">Your Information</h3>
                  {[
                    { placeholder: 'Full Name', key: 'name', type: 'text', required: true },
                    { placeholder: 'Email Address', key: 'email', type: 'email', required: true },
                    { placeholder: 'Phone Number', key: 'phone', type: 'text', required: false },
                  ].map(f => (
                    <input key={f.key} required={f.required} type={f.type}
                      value={form[f.key]}
                      onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                      placeholder={f.placeholder}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
                    />
                  ))}
                  <textarea required value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} rows={3}
                    placeholder="Tell us about your needs..."
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 resize-none"
                  />
                  <motion.button type="submit" disabled={submitting} whileTap={{ scale: 0.98 }}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-xl text-sm font-semibold hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 transition-all shadow-md shadow-blue-200">
                    {submitting ? 'Submitting...' : 'Submit Inquiry'}
                  </motion.button>
                  <button type="button" onClick={() => setShowForm(false)} className="w-full text-slate-400 text-xs hover:text-slate-600 transition-colors py-1">Cancel</button>
                </motion.form>
              )}

              <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 gap-2">
                {['No commitment required', 'Response within 24 hours', 'Verified inspection on file'].map(t => (
                  <div key={t} className="flex items-center gap-2 text-xs text-slate-400">
                    <div className="w-4 h-4 bg-green-50 rounded-full flex items-center justify-center flex-shrink-0">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    </div>
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
