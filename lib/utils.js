export function statusLabel(status) {
  const map = {
    draft: 'Draft',
    inspection_pending: 'Inspection Pending',
    inspected: 'Inspected',
    admin_review: 'Admin Review',
    approved: 'Approved',
    listed: 'Listed',
    inquiry_received: 'Inquiry Received',
    reserved: 'Reserved',
    sold: 'Sold',
    removed: 'Removed',
    archived: 'Archived',
  }
  return map[status] ?? status
}

export function statusColor(status) {
  const map = {
    draft: 'bg-gray-100 text-gray-700',
    inspection_pending: 'bg-yellow-100 text-yellow-800',
    inspected: 'bg-blue-100 text-blue-800',
    admin_review: 'bg-orange-100 text-orange-800',
    approved: 'bg-green-100 text-green-800',
    listed: 'bg-emerald-100 text-emerald-800',
    inquiry_received: 'bg-purple-100 text-purple-800',
    reserved: 'bg-indigo-100 text-indigo-800',
    sold: 'bg-gray-200 text-gray-700',
    removed: 'bg-red-100 text-red-700',
    archived: 'bg-gray-100 text-gray-500',
  }
  return map[status] ?? 'bg-gray-100 text-gray-700'
}

export function inquiryStatusLabel(status) {
  const map = {
    new: 'New',
    contacted: 'Contacted',
    quoted: 'Quoted',
    follow_up: 'Follow-up Needed',
    reserved: 'Reserved',
    closed_won: 'Closed Won',
    closed_lost: 'Closed Lost',
  }
  return map[status] ?? status
}

export function inquiryStatusColor(status) {
  const map = {
    new: 'bg-blue-100 text-blue-800',
    contacted: 'bg-yellow-100 text-yellow-800',
    quoted: 'bg-purple-100 text-purple-800',
    follow_up: 'bg-orange-100 text-orange-800',
    reserved: 'bg-indigo-100 text-indigo-800',
    closed_won: 'bg-green-100 text-green-800',
    closed_lost: 'bg-red-100 text-red-700',
  }
  return map[status] ?? 'bg-gray-100 text-gray-700'
}

export function inspectionStatusColor(status) {
  const map = {
    draft: 'bg-gray-100 text-gray-700',
    submitted: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-700',
  }
  return map[status] ?? 'bg-gray-100 text-gray-700'
}

export function conditionLabel(condition) {
  const map = {
    new: 'New',
    like_new: 'Like New',
    good: 'Good',
    fair: 'Fair',
    poor: 'Poor',
  }
  return map[condition] ?? condition
}

export function conditionColor(condition) {
  const map = {
    new: 'bg-emerald-100 text-emerald-800',
    like_new: 'bg-green-100 text-green-800',
    good: 'bg-blue-100 text-blue-800',
    fair: 'bg-yellow-100 text-yellow-800',
    poor: 'bg-red-100 text-red-700',
  }
  return map[condition] ?? 'bg-gray-100 text-gray-700'
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)
}
