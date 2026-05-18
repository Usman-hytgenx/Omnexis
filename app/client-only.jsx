'use client'
import { useState, useEffect } from 'react'

export function ClientOnly({ children }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)

    const reload = () => window.location.reload()

    // browser back/forward buttons (Next.js SPA router cache)
    window.addEventListener('popstate', reload)
    // bfcache restoration (tab restore, external back navigation)
    const onPageShow = (e) => { if (e.persisted) reload() }
    window.addEventListener('pageshow', onPageShow)

    return () => {
      window.removeEventListener('popstate', reload)
      window.removeEventListener('pageshow', onPageShow)
    }
  }, [])

  if (!mounted) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return children
}
