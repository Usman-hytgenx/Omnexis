'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { saveSession } from '@/lib/session'
import { ROLE_HOME } from '@/lib/auth'

const DEMO_CREDS = [
  { role: 'Admin', email: 'admin@omnexis.com', pass: 'admin123', color: 'bg-blue-500', desc: 'Full platform control' },
  { role: 'Inspector', email: 'inspector@omnexis.com', pass: 'inspector123', color: 'bg-green-500', desc: 'Submit inspections' },
  { role: 'Owner', email: 'owner@omnexis.com', pass: 'owner123', color: 'bg-purple-500', desc: 'View inventory' },
]

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (!res.ok) { setError('Invalid email or password.'); setLoading(false); return }
    saveSession(data.user)
    router.push(ROLE_HOME[data.user.role] ?? '/')
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex-col items-center justify-center p-12 overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-60 h-60 bg-indigo-600/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />

        <div className="relative text-center max-w-md">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-900/50">
              <span className="text-white font-bold text-4xl">O</span>
            </div>
            <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
              The Trust Layer for Container Resale
            </h1>
            <p className="text-slate-400 text-base leading-relaxed mb-10">
              Standardized inspections. Verified records. Transparent marketplace. Built for the secondary intermodal container market.
            </p>
            <div className="grid grid-cols-3 gap-4 text-center">
              {[
                { value: '100%', label: 'Inspected' },
                { value: '4', label: 'US Locations' },
                { value: '24h', label: 'Response Time' },
              ].map(s => (
                <div key={s.label} className="glass rounded-2xl p-4">
                  <p className="text-2xl font-bold text-white">{s.value}</p>
                  <p className="text-xs text-slate-400 mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">O</span>
              </div>
              <span className="font-bold text-slate-900 text-2xl">Omnexis <span className="text-blue-600">Global</span></span>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
              <p className="text-slate-500 text-sm mt-1">Sign in to access your dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-slate-50 transition-colors"
                  placeholder="you@omnexis.com" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-slate-50 transition-colors"
                  placeholder="••••••••" />
              </div>

              {error && (
                <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">
                  {error}
                </motion.p>
              )}

              <motion.button type="submit" disabled={loading} whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3.5 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all disabled:opacity-50 shadow-lg shadow-blue-200 text-sm mt-2">
                {loading ? 'Signing in...' : 'Sign In'}
              </motion.button>
            </form>

            {/* Demo credentials */}
            <div className="mt-7 pt-6 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Quick Demo Access</p>
              <div className="space-y-2">
                {DEMO_CREDS.map(c => (
                  <motion.button key={c.role} type="button" whileHover={{ x: 2 }} whileTap={{ scale: 0.98 }}
                    onClick={() => { setEmail(c.email); setPassword(c.pass) }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors text-left border border-slate-100"
                  >
                    <div className={`w-7 h-7 ${c.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white text-xs font-bold">{c.role[0]}</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">{c.role}</p>
                      <p className="text-xs text-slate-400">{c.desc}</p>
                    </div>
                    <div className="ml-auto text-slate-300 text-xs">Click to fill</div>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 mt-4">
            <Link href="/" className="hover:text-blue-600 transition-colors">Browse public marketplace without signing in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
