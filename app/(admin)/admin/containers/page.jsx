'use client'
import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { QRCodeCanvas } from 'qrcode.react'
import Link from 'next/link'
import { statusLabel, statusColor, conditionLabel, conditionColor, formatCurrency } from '@/lib/utils'
import { Badge } from '@/components/shared/Badge'

const OWNERS = [
  { id: 'owner-1', name: 'Pacific Cargo Ltd' },
  { id: 'owner-2', name: 'Atlantic Shipping Co' },
]
const EMPTY_FORM = {
  containerNumber: '', type: '20ft', size: '20', height: 'Standard',
  location: '', ownerId: 'owner-1', ownerName: 'Pacific Cargo Ltd',
  condition: 'good', retailPrice: '', description: '',
}

// ── QR Modal ────────────────────────────────────────────────────────────────
function QRModal({ container, onClose }) {
  const canvasRef = useRef(null)
  const url = typeof window !== 'undefined' ? `${window.location.origin}/containers/${container.id}` : ''

  function download() {
    const canvas = canvasRef.current?.querySelector('canvas')
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `QR-${container.containerNumber}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
        className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl text-center" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div className="text-left">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Container QR</p>
            <p className="font-mono font-bold text-slate-900 text-lg">{container.containerNumber}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-900 text-xl w-8 h-8 flex items-center justify-center">✕</button>
        </div>
        <div ref={canvasRef} className="flex justify-center p-4 bg-white border-2 border-slate-100 rounded-2xl mb-4">
          <QRCodeCanvas value={url} size={200} level="H" bgColor="#ffffff" fgColor="#0f172a" />
        </div>
        <p className="text-xs text-slate-400 break-all mb-6 px-2">{url}</p>
        <div className="flex gap-3">
          <button onClick={download} className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200">Download PNG</button>
          <button onClick={() => window.open(url, '_blank')} className="flex-1 border border-slate-200 text-slate-700 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">Preview</button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Container Form Modal ─────────────────────────────────────────────────────
function ContainerFormModal({ initial, onClose, onSaved }) {
  const [form, setForm] = useState(initial ?? EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const isEdit = !!initial

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    const body = { ...form, retailPrice: form.retailPrice ? Number(form.retailPrice) : undefined }
    if (isEdit) {
      await fetch(`/api/containers/${initial.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    } else {
      await fetch('/api/containers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    }
    setSaving(false)
    onSaved()
    onClose()
  }

  const field = (label, key, placeholder, type = 'text', required = true) => (
    <div key={key}>
      <label className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</label>
      <input required={required} type={type} placeholder={placeholder} value={form[key]}
        onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
        className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50" />
    </div>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-900">{isEdit ? `Edit ${initial.containerNumber}` : 'Add New Container'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-900 text-xl">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('Container Number', 'containerNumber', 'MSCU1234567')}
            {field('Location', 'location', 'Los Angeles, CA')}
            {field('Retail Price (USD)', 'retailPrice', '3500', 'number', false)}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Type</label>
              <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50">
                {['20ft', '40ft', '40ft_hc', '45ft', '10ft'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Condition</label>
              <select value={form.condition} onChange={e => setForm(p => ({ ...p, condition: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50">
                {['new', 'like_new', 'good', 'fair', 'poor'].map(c => <option key={c} value={c}>{conditionLabel(c)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Owner</label>
              <select value={form.ownerId} onChange={e => {
                const o = OWNERS.find(o => o.id === e.target.value)
                setForm(p => ({ ...p, ownerId: o.id, ownerName: o.name }))
              }} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50">
                {OWNERS.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Description</label>
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-slate-200 text-slate-700 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 shadow-sm shadow-blue-200">
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Container'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

// ── CSV Import Modal ─────────────────────────────────────────────────────────
function CSVModal({ onClose, onImported }) {
  const [rows, setRows] = useState([])
  const [importing, setImporting] = useState(false)
  const [done, setDone] = useState(false)
  const [ownerId, setOwnerId] = useState('owner-1')
  const fileRef = useRef(null)

  const CSV_HEADERS = 'containerNumber,type,location,condition,retailPrice,description'

  function parseCSV(text) {
    const lines = text.trim().split('\n').filter(Boolean)
    const start = lines[0].toLowerCase().includes('containernumber') ? 1 : 0
    return lines.slice(start).map(line => {
      const [containerNumber, type, location, condition, retailPrice, ...desc] = line.split(',')
      return {
        containerNumber: containerNumber?.trim(),
        type: type?.trim() || '20ft',
        location: location?.trim(),
        condition: condition?.trim() || 'good',
        retailPrice: retailPrice?.trim() ? Number(retailPrice.trim()) : undefined,
        description: desc.join(',').trim(),
      }
    }).filter(r => r.containerNumber)
  }

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setRows(parseCSV(ev.target.result))
    reader.readAsText(file)
  }

  async function handleImport() {
    setImporting(true)
    const owner = OWNERS.find(o => o.id === ownerId)
    for (const row of rows) {
      await fetch('/api/containers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...row, ownerId: owner.id, ownerName: owner.name, size: '20', height: 'Standard' }),
      })
    }
    setImporting(false)
    setDone(true)
    setTimeout(() => { onImported(); onClose() }, 1200)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-900">CSV Import</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-900 text-xl">✕</button>
        </div>

        <div className="bg-slate-50 rounded-xl p-4 mb-5 text-xs font-mono text-slate-500 border border-slate-100">
          <p className="text-slate-400 text-xs mb-1 font-sans font-medium">Expected CSV format:</p>
          {CSV_HEADERS}
        </div>

        <div className="flex items-center gap-4 mb-5">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Assign Owner</label>
            <select value={ownerId} onChange={e => setOwnerId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              {OWNERS.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Upload CSV File</label>
            <input ref={fileRef} type="file" accept=".csv,.txt" onChange={handleFile} className="hidden" />
            <button onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-slate-200 rounded-xl py-2.5 text-sm text-slate-500 hover:border-blue-400 hover:text-blue-600 transition-colors">
              Choose file
            </button>
          </div>
        </div>

        {rows.length > 0 && (
          <>
            <p className="text-sm font-medium text-slate-700 mb-3">{rows.length} container{rows.length !== 1 ? 's' : ''} ready to import</p>
            <div className="bg-slate-50 rounded-xl overflow-hidden border border-slate-100 mb-5 max-h-52 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-100">
                  <tr>{['#', 'Type', 'Location', 'Condition', 'Price'].map(h => (
                    <th key={h} className="text-left px-3 py-2 text-slate-500 font-semibold uppercase tracking-wide">{h}</th>
                  ))}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r, i) => (
                    <tr key={i} className="hover:bg-white">
                      <td className="px-3 py-2 font-mono font-bold text-slate-800">{r.containerNumber}</td>
                      <td className="px-3 py-2 text-slate-600">{r.type}</td>
                      <td className="px-3 py-2 text-slate-600">{r.location}</td>
                      <td className="px-3 py-2 text-slate-600 capitalize">{r.condition}</td>
                      <td className="px-3 py-2 text-slate-600">{r.retailPrice ? `$${r.retailPrice}` : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {done && <p className="text-center text-green-600 font-semibold text-sm mb-4">Import complete!</p>}

        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 border border-slate-200 text-slate-700 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button onClick={handleImport} disabled={rows.length === 0 || importing || done}
            className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 shadow-sm shadow-blue-200">
            {importing ? `Importing ${rows.length}...` : `Import ${rows.length} Container${rows.length !== 1 ? 's' : ''}`}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function AdminContainers() {
  const [containers, setContainers] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // null | 'add' | 'csv' | container(edit) | { qr: container }
  const [search, setSearch] = useState('')

  async function load() {
    try {
      const data = await fetch('/api/containers').then(r => r.json())
      setContainers(data)
    } catch {}
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function setStatus(c, status) {
    const extra = {}
    if (status === 'sold') { extra.listingStatus = 'unlisted'; extra.availabilityStatus = 'sold' }
    if (status === 'reserved') { extra.availabilityStatus = 'reserved' }
    await fetch(`/api/containers/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, ...extra }),
    })
    load()
  }

  async function publishListing(c) {
    await fetch(`/api/containers/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'listed', listingStatus: 'listed', availabilityStatus: 'available', quoteStatus: 'available' }),
    })
    load()
  }

  const filtered = containers.filter(c =>
    !search || c.containerNumber.toLowerCase().includes(search.toLowerCase()) || c.location.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-slate-200 rounded-xl w-48" />
      <div className="h-64 bg-slate-200 rounded-2xl" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Container Inventory</h1>
          <p className="text-sm text-slate-500 mt-0.5">{containers.length} containers total</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button onClick={() => setModal('csv')}
            className="inline-flex items-center gap-1.5 border border-slate-200 text-slate-700 px-3.5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            CSV Import
          </button>
          <button onClick={() => setModal('add')}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200">
            + Add Container
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by container number or location..."
          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm" />
        <svg className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                {['Container #', 'Type', 'Location', 'Owner', 'Condition', 'Status', 'Price', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((c, i) => (
                <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-4 py-3.5 font-mono font-bold text-slate-900 text-xs">{c.containerNumber}</td>
                  <td className="px-4 py-3.5 text-slate-600 text-xs">{c.type}</td>
                  <td className="px-4 py-3.5 text-slate-600 text-xs">{c.location}</td>
                  <td className="px-4 py-3.5 text-slate-600 text-xs">{c.ownerName}</td>
                  <td className="px-4 py-3.5"><Badge label={conditionLabel(c.condition)} className={conditionColor(c.condition)} /></td>
                  <td className="px-4 py-3.5"><Badge label={statusLabel(c.status)} className={statusColor(c.status)} /></td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900 text-xs">{c.retailPrice ? formatCurrency(c.retailPrice) : <span className="text-slate-400">-</span>}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {c.status === 'approved' && (
                        <button onClick={() => publishListing(c)} className="text-xs bg-emerald-600 text-white px-2.5 py-1 rounded-lg hover:bg-emerald-700 transition-colors font-medium">Publish</button>
                      )}
                      {['listed', 'inquiry_received'].includes(c.status) && (
                        <button onClick={() => setStatus(c, 'reserved')} className="text-xs bg-indigo-600 text-white px-2.5 py-1 rounded-lg hover:bg-indigo-700 transition-colors font-medium">Reserve</button>
                      )}
                      {['listed', 'inquiry_received', 'reserved'].includes(c.status) && (
                        <button onClick={() => setStatus(c, 'sold')} className="text-xs bg-slate-700 text-white px-2.5 py-1 rounded-lg hover:bg-slate-800 transition-colors font-medium">Sold</button>
                      )}
                      {!['sold', 'removed', 'archived'].includes(c.status) && (
                        <button onClick={() => setModal(c)} className="text-xs border border-slate-200 text-slate-600 px-2.5 py-1 rounded-lg hover:bg-slate-50 transition-colors font-medium">Edit</button>
                      )}
                      <button onClick={() => setModal({ qr: c })} className="text-xs border border-slate-200 text-slate-600 px-2.5 py-1 rounded-lg hover:bg-slate-50 transition-colors font-medium flex items-center gap-1">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                          <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
                          <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="3" height="3" rx="0.5"/>
                          <rect x="19" y="14" width="2" height="2" rx="0.5"/><rect x="14" y="19" width="2" height="2" rx="0.5"/>
                          <rect x="18" y="18" width="3" height="3" rx="0.5"/>
                        </svg>
                        QR
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400 text-sm">No containers found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {modal === 'add' && <ContainerFormModal onClose={() => setModal(null)} onSaved={load} />}
        {modal && modal.id && !modal.qr && <ContainerFormModal initial={modal} onClose={() => setModal(null)} onSaved={load} />}
        {modal && modal.qr && <QRModal container={modal.qr} onClose={() => setModal(null)} />}
        {modal === 'csv' && <CSVModal onClose={() => setModal(null)} onImported={load} />}
      </AnimatePresence>
    </div>
  )
}
