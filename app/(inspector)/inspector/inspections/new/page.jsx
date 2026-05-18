'use client'
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getSession } from '@/lib/session'

const CHECKLIST_FIELDS = [
  { key: 'exteriorWalls', label: 'Exterior Walls', options: ['excellent', 'good', 'fair', 'poor'] },
  { key: 'roof', label: 'Roof', options: ['excellent', 'good', 'fair', 'poor'] },
  { key: 'floor', label: 'Floor', options: ['excellent', 'good', 'fair', 'poor'] },
  { key: 'doors', label: 'Doors', options: ['excellent', 'good', 'fair', 'poor'] },
  { key: 'locking', label: 'Locking Mechanism', options: ['functional', 'needs_service', 'broken'] },
  { key: 'structural', label: 'Structural Integrity', options: ['sound', 'minor_issues', 'major_issues'] },
  { key: 'rust', label: 'Rust Level', options: ['none', 'minor', 'moderate', 'severe'] },
  { key: 'cleanliness', label: 'Cleanliness', options: ['clean', 'needs_cleaning', 'heavily_soiled'] },
  { key: 'ventilation', label: 'Ventilation', options: ['excellent', 'good', 'fair', 'blocked'] },
  { key: 'overall', label: 'Overall Rating', options: ['excellent', 'good', 'fair', 'poor'] },
]

const DEFAULT_CHECKLIST = {
  exteriorWalls: 'good', roof: 'good', floor: 'good', doors: 'good',
  locking: 'functional', structural: 'sound', rust: 'none',
  cleanliness: 'clean', ventilation: 'good', overall: 'good',
}

export default function NewInspection() {
  const router = useRouter()
  const fileRef = useRef(null)
  const [step, setStep] = useState(1)
  const [containerNumber, setContainerNumber] = useState('')
  const [containerId, setContainerId] = useState('')
  const [containerSearch, setContainerSearch] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [checklist, setChecklist] = useState(DEFAULT_CHECKLIST)
  const [notes, setNotes] = useState('')
  const [photos, setPhotos] = useState([])
  const [previews, setPreviews] = useState([])
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  async function searchContainers() {
    const data = await fetch('/api/containers').then(r => r.json())
    const filtered = data.filter(c =>
      c.containerNumber.toLowerCase().includes(containerSearch.toLowerCase()) &&
      ['draft', 'inspection_pending'].includes(c.status)
    )
    setSearchResults(filtered.map(c => ({ id: c.id, containerNumber: c.containerNumber, location: c.location })))
  }

  function selectContainer(id, num) {
    setContainerId(id)
    setContainerNumber(num)
    setSearchResults([])
    setContainerSearch('')
  }

  function handlePhotoChange(e) {
    const files = Array.from(e.target.files ?? [])
    setPhotos(prev => [...prev, ...files])
    files.forEach(f => {
      const reader = new FileReader()
      reader.onload = ev => setPreviews(prev => [...prev, ev.target?.result])
      reader.readAsDataURL(f)
    })
  }

  function removePhoto(idx) {
    setPhotos(prev => prev.filter((_, i) => i !== idx))
    setPreviews(prev => prev.filter((_, i) => i !== idx))
  }

  async function submitInspection(status) {
    setSaving(true)
    const session = getSession()
    if (!session) return

    let uploadedPhotos = []
    if (photos.length > 0) {
      setUploading(true)
      const fd = new FormData()
      photos.forEach(p => fd.append('photos', p))
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      uploadedPhotos = data.paths ?? []
      setUploading(false)
    }

    const payload = {
      containerId: containerId || `manual-${Date.now()}`,
      containerNumber,
      inspectorId: session.id,
      inspectorName: session.name,
      checklist,
      conditionNotes: notes,
      photos: uploadedPhotos,
      status,
      submittedAt: status === 'submitted' ? new Date().toISOString() : undefined,
    }

    await fetch('/api/inspections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    setSaving(false)
    router.push('/inspector')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/inspector" className="text-sm text-gray-500 hover:text-gray-900">Inspections</Link>
        <span className="text-gray-300">/</span>
        <span className="text-sm font-medium text-gray-900">New Inspection</span>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${step >= s ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-500'}`}>{s}</div>
            {s < 3 && <div className={`h-0.5 w-16 ${step > s ? 'bg-green-600' : 'bg-gray-200'}`} />}
          </div>
        ))}
        <div className="ml-2 text-sm text-gray-500">
          {step === 1 ? 'Container Info' : step === 2 ? 'Inspection Checklist' : 'Photos & Submit'}
        </div>
      </div>

      {/* Step 1: Container */}
      {step === 1 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <h2 className="font-semibold text-gray-900">Container Information</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Existing Container</label>
            <div className="flex gap-2">
              <input
                value={containerSearch}
                onChange={e => setContainerSearch(e.target.value)}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Search by container number..."
              />
              <button onClick={searchContainers} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-200 transition-colors">Search</button>
            </div>
            {searchResults.length > 0 && (
              <div className="mt-2 border border-gray-200 rounded-lg divide-y">
                {searchResults.map(r => (
                  <button key={r.id} onClick={() => selectContainer(r.id, r.containerNumber)}
                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 transition-colors">
                    <span className="font-mono text-sm font-medium text-gray-900">{r.containerNumber}</span>
                    <span className="text-xs text-gray-500 ml-2">{r.location}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">or enter manually</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Container Number</label>
            <input
              value={containerNumber}
              onChange={e => setContainerNumber(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 font-mono"
              placeholder="MSCU1234567"
            />
          </div>

          <button
            onClick={() => setStep(2)}
            disabled={!containerNumber}
            className="w-full bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            Continue to Checklist
          </button>
        </div>
      )}

      {/* Step 2: Checklist */}
      {step === 2 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Inspection Checklist</h2>
            <span className="font-mono text-sm text-gray-500">{containerNumber}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CHECKLIST_FIELDS.map(field => (
              <div key={field.key}>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">{field.label}</label>
                <div className="flex flex-wrap gap-1.5">
                  {field.options.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setChecklist(prev => ({ ...prev, [field.key]: opt }))}
                      className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors capitalize ${
                        checklist[field.key] === opt
                          ? 'bg-green-600 text-white border-green-600'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'
                      }`}
                    >
                      {opt.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Condition Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={4}
              placeholder="Describe the condition of the container in detail..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm hover:bg-gray-50">Back</button>
            <button onClick={() => setStep(3)} className="flex-1 bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700">Continue to Photos</button>
          </div>
        </div>
      )}

      {/* Step 3: Photos */}
      {step === 3 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Photos</h2>
            <span className="font-mono text-sm text-gray-500">{containerNumber}</span>
          </div>

          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-green-400 hover:bg-green-50 transition-colors"
          >
            <p className="text-gray-500 text-sm">Tap to add photos</p>
            <p className="text-gray-400 text-xs mt-1">JPG, PNG up to 10MB each</p>
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={handlePhotoChange} className="hidden" />
          </div>

          {previews.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {previews.map((src, idx) => (
                <div key={idx} className="relative">
                  <img src={src} alt="" className="w-full h-24 object-cover rounded-lg border border-gray-100" />
                  <button
                    onClick={() => removePhoto(idx)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center hover:bg-red-600"
                  >x</button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm hover:bg-gray-50">Back</button>
            <button
              onClick={() => submitInspection('draft')}
              disabled={saving}
              className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50"
            >
              Save Draft
            </button>
            <button
              onClick={() => submitInspection('submitted')}
              disabled={saving || !containerNumber}
              className="flex-1 bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : saving ? 'Submitting...' : 'Submit for Review'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
