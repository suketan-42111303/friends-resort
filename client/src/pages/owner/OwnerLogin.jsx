import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { setToken, getToken, API_BASE } from '../../utils/ownerApi'

const GOLD    = '#c9a84c'
const GOLD_LT = '#e0c472'
const NAVY    = '#0a1628'
const NAVY_DEEP = '#060e1a'
const RED     = '#ef4444'

export default function OwnerLogin() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  // Already logged in? Go straight to dashboard
  useEffect(() => {
    if (getToken()) navigate('/owner/dashboard', { replace: true })
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/owner/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Login failed')
      setToken(data.token)
      navigate('/owner/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: NAVY, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>

      {/* Background orb */}
      <div style={{ position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,168,76,0.07) 0%, transparent 65%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 420, position: 'relative' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <p style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '1.5rem', fontWeight: 700, marginBottom: 4 }}>
            Friends' Resort
          </p>
          <p style={{ color: GOLD, fontSize: 9, letterSpacing: '4px', textTransform: 'uppercase' }}>Owner Portal</p>
        </div>

        {/* Card */}
        <div style={{ background: NAVY_DEEP, border: '1px solid rgba(201,168,76,0.18)', borderRadius: 14, padding: '36px 32px' }}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '1.4rem', fontWeight: 700, marginBottom: 6, textAlign: 'center' }}>
            Owner Login
          </h1>
          <div className="gold-divider" style={{ marginBottom: 28 }} />

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 7, padding: '10px 14px', marginBottom: 20 }}>
              <p style={{ color: RED, fontSize: '0.82rem' }}>⚠ {error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', color: 'rgba(201,168,76,0.75)', fontSize: 10, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 8 }}>
                Username
              </label>
              <input
                type="text" value={username} autoComplete="username"
                onChange={e => setUsername(e.target.value)}
                placeholder="admin"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', color: 'rgba(201,168,76,0.75)', fontSize: 10, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 8 }}>
                Password
              </label>
              <input
                type="password" value={password} autoComplete="current-password"
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                style={inputStyle}
              />
            </div>

            <button
              type="submit" disabled={loading || !username || !password}
              style={{
                width: '100%', padding: '13px 0',
                background: loading || !username || !password ? 'rgba(201,168,76,0.3)' : GOLD,
                color: NAVY, fontWeight: 700, fontSize: 11,
                letterSpacing: '2.5px', textTransform: 'uppercase',
                borderRadius: 5, border: 'none',
                cursor: loading || !username || !password ? 'not-allowed' : 'pointer',
                transition: 'background .2s',
              }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.72rem', marginTop: 20 }}>
          This portal is for authorised staff only.
        </p>
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '11px 14px',
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(201,168,76,0.22)',
  borderRadius: 6, color: '#fff',
  fontSize: '0.875rem', fontFamily: 'Inter, sans-serif',
  outline: 'none',
  boxSizing: 'border-box',
}
