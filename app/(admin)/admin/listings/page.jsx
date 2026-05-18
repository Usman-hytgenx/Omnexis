'use client'
import { useEffect, useState } from 'react'
import { conditionLabel, conditionColor, formatCurrency, formatDate } from '@/lib/utils'
import { Badge } from '@/components/shared/Badge'

export default function AdminListings() {
  const [containers, setContainers] = useState([])
  const [loading, setLoading] = useState(true)

  async function load() {
    try {
      const data = await fetch('/api/containers').then(r => r.json())
      setContainers(data)
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function toggleListing(c) {
    const next = c.listingStatus === 'listed' ? 'unlisted' : 'listed'
    await fetch(`/api/containers/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        listingStatus: next,
        status: next === 'listed' ? 'listed' : 'approved',
        availabilityStatus: next === 'listed' ? 'available' : 'unavailable',
      }),
    })
    load()
  }

  if (loading) return <div className="text-center py-20 text-gray-500">Loading...</div>

  const listed = containers.filter(c => c.listingStatus === 'listed')
  const approved = containers.filter(c => c.status === 'approved' && c.listingStatus !== 'listed')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Listing Management</h1>
        <p className="text-sm text-gray-500 mt-1">{listed.length} active listings</p>
      </div>

      {approved.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-sm font-medium text-green-800 mb-3">{approved.length} container(s) approved and ready to list</p>
          <div className="space-y-2">
            {approved.map(c => (
              <div key={c.id} className="bg-white rounded-lg px-4 py-3 flex items-center justify-between border border-green-100">
                <div>
                  <p className="text-sm font-medium font-mono text-gray-900">{c.containerNumber}</p>
                  <p className="text-xs text-gray-500">{c.type} - {c.location}</p>
                </div>
                <button onClick={() => toggleListing(c)} className="bg-green-600 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-green-700 transition-colors">
                  Publish
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Active Listings</h2>
        </div>
        {listed.length === 0 && (
          <p className="text-center py-12 text-sm text-gray-400">No active listings</p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              {listed.length > 0 && (
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Container</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Location</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Condition</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Price</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Listed</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-gray-50">
              {listed.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-mono font-medium text-gray-900">{c.containerNumber}</td>
                  <td className="px-5 py-3 text-gray-600">{c.type}</td>
                  <td className="px-5 py-3 text-gray-600">{c.location}</td>
                  <td className="px-5 py-3"><Badge label={conditionLabel(c.condition)} className={conditionColor(c.condition)} /></td>
                  <td className="px-5 py-3 font-medium text-gray-900">{c.retailPrice ? formatCurrency(c.retailPrice) : 'Quote only'}</td>
                  <td className="px-5 py-3 text-gray-500">{formatDate(c.updatedAt)}</td>
                  <td className="px-5 py-3">
                    <button onClick={() => toggleListing(c)} className="text-xs text-red-500 hover:underline">Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
