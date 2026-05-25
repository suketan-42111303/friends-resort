import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { GOLD, NAVY, NAVY_DEEP, FLOOR_NAMES, bookingRef, formatDate } from '../utils/booking'
import { API_BASE } from '../utils/ownerApi'

const GREEN = '#22c55e'
const RED   = '#ef4444'

// ── Shared sub-components ─────────────────────────────────────────────────────

function Row({ label, value, gold }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', gap: 12 }}>
      <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem', flexShrink: 0 }}>{label}</span>
      <span style={{ color: gold ? GOLD : '#fff', fontSize: '0.88rem', fontWeight: gold ? 700 : 400, textAlign: 'right', fontFamily: gold ? "'Playfair Display', serif" : 'inherit' }}>
        {value}
      </span>
    </div>
  )
}

// ── Status-driven banner config ───────────────────────────────────────────────

function bannerConfig(status) {
  if (status === 'approved') return {
    bg:         'rgba(34,197,94,0.08)',
    border:     'rgba(34,197,94,0.25)',
    iconBg:     'rgba(34,197,94,0.15)',
    iconBorder: 'rgba(34,197,94,0.5)',
    icon:       '✓',
    label:      'Booking Approved',
    title:      'Your Booking is Confirmed!',
    badgeBg:    'rgba(34,197,94,0.15)',
    badgeBorder:'rgba(34,197,94,0.4)',
    badgeColor: GREEN,
    badgeText:  'Approved — Proceed to Payment',
  }
  if (status === 'rejected') return {
    bg:         'rgba(239,68,68,0.07)',
    border:     'rgba(239,68,68,0.25)',
    iconBg:     'rgba(239,68,68,0.15)',
    iconBorder: 'rgba(239,68,68,0.5)',
    icon:       '✕',
    label:      'Booking Rejected',
    title:      'Booking Not Approved',
    badgeBg:    'rgba(239,68,68,0.15)',
    badgeBorder:'rgba(239,68,68,0.4)',
    badgeColor: RED,
    badgeText:  'Rejected by Owner',
  }
  // default: pending
  return {
    bg:         'rgba(201,168,76,0.06)',
    border:     'rgba(201,168,76,0.18)',
    iconBg:     'rgba(201,168,76,0.15)',
    iconBorder: 'rgba(201,168,76,0.5)',
    icon:       '✓',
    label:      'Request Received',
    title:      'Booking Submitted',
    badgeBg:    'rgba(201,168,76,0.12)',
    badgeBorder:'rgba(201,168,76,0.35)',
    badgeColor: GOLD,
    badgeText:  'Pending Owner Approval',
  }
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function BookingConfirmation() {
  const { bookingId } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [justChanged, setJustChanged] = useState(false) // for highlight flash
  const prevStatus = useRef(null)

  // Initial fetch
  useEffect(() => {
    window.scrollTo({ top: 0 })
    fetch(`${API_BASE}/api/bookings/${bookingId}`)
      .then(r => r.json())
      .then(d => {
        if (d.error) setError(d.error)
        else { setBooking(d); prevStatus.current = d.status }
      })
      .catch(() => setError('Could not load booking details.'))
      .finally(() => setLoading(false))
  }, [bookingId])

  // Poll every 30 s while status is still pending
  useEffect(() => {
    if (!booking || booking.status !== 'pending') return
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/bookings/${bookingId}`)
        if (!res.ok) return
        const data = await res.json()
        if (data.status !== prevStatus.current) {
          prevStatus.current = data.status
          setBooking(data)
          setJustChanged(true)
          setTimeout(() => setJustChanged(false), 4000)
        }
      } catch (_) {}
    }, 30000)
    return () => clearInterval(interval)
  }, [booking?.status, bookingId])

  if (loading) {
    return (
      <div style={{ background: NAVY, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.875rem' }}>Loading booking…</p>
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div style={{ background: NAVY, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 }}>
        <p style={{ color: RED, fontSize: '0.9rem' }}>{error || 'Booking not found.'}</p>
        <Link to="/rooms" style={{ color: GOLD, fontSize: '0.85rem' }}>← Back to Rooms</Link>
      </div>
    )
  }

  const cfg      = bannerConfig(booking.status)
  const ref      = bookingRef(booking.id)
  const nights   = Math.max(0, (new Date(booking.check_out) - new Date(booking.check_in)) / 86400000)
  const floorName = FLOOR_NAMES[booking.floor] || `Floor ${booking.floor}`
  const acLabel   = booking.ac ? 'Air Conditioned' : 'Non-AC'
  const isPending  = booking.status === 'pending'
  const isApproved = booking.status === 'approved'
  const isRejected = booking.status === 'rejected'

  return (
    <div style={{ background: NAVY, minHeight: '100vh', paddingBottom: 80 }}>

      {/* ── Status change flash ── */}
      {justChanged && (
        <div style={{
          position: 'fixed', top: 72, left: '50%', transform: 'translateX(-50%)', zIndex: 100,
          background: isApproved ? 'rgba(34,197,94,0.95)' : 'rgba(239,68,68,0.95)',
          color: '#fff', padding: '12px 28px', borderRadius: 8,
          fontSize: '0.9rem', fontWeight: 600, boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
          whiteSpace: 'nowrap',
        }}>
          {isApproved ? '🎉 Your booking has been approved! You can now pay.' : '⚠ Your booking was rejected.'}
        </div>
      )}

      {/* ── Banner ── */}
      <div style={{ background: cfg.bg, borderBottom: `1px solid ${cfg.border}`, padding: '120px 24px 48px', textAlign: 'center' }}>
        <div style={{ width: 60, height: 60, borderRadius: '50%', background: cfg.iconBg, border: `2px solid ${cfg.iconBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28, color: isRejected ? RED : isApproved ? GREEN : GOLD }}>
          {cfg.icon}
        </div>

        <p style={{ color: isRejected ? RED : isApproved ? GREEN : GOLD, fontSize: 10, letterSpacing: '4px', textTransform: 'uppercase', marginBottom: 12 }}>
          {cfg.label}
        </p>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.8rem,4vw,2.6rem)', fontWeight: 700, color: '#fff', marginBottom: 14 }}>
          {cfg.title}
        </h1>
        <div className="gold-divider" style={{ marginBottom: 16 }} />

        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem', marginBottom: 6 }}>Booking Reference</p>
        <p style={{ fontFamily: "'Playfair Display', serif", color: GOLD, fontSize: 'clamp(1.6rem,4vw,2.4rem)', fontWeight: 700, letterSpacing: '3px' }}>
          {ref}
        </p>

        {/* Status badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 16, background: cfg.badgeBg, border: `1px solid ${cfg.badgeBorder}`, borderRadius: 20, padding: '6px 18px' }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: cfg.badgeColor, display: 'inline-block' }} />
          <span style={{ color: cfg.badgeColor, fontSize: '0.78rem', fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase' }}>
            {cfg.badgeText}
          </span>
        </div>

        {/* Approved: Pay Now button */}
        {isApproved && (
          <div style={{ marginTop: 24 }}>
            <button
              onClick={() => alert('Secure Razorpay payment coming soon.\nPlease contact the resort to complete payment:\nresort@example.com')}
              style={{
                background: GREEN, color: '#fff', fontWeight: 700, fontSize: 12,
                letterSpacing: '2px', textTransform: 'uppercase',
                padding: '14px 40px', borderRadius: 5, border: 'none', cursor: 'pointer',
                boxShadow: '0 0 24px rgba(34,197,94,0.35)',
                transition: 'opacity .2s',
              }}
              onMouseOver={e => (e.currentTarget.style.opacity = '0.85')}
              onMouseOut={e  => (e.currentTarget.style.opacity = '1')}
            >
              Proceed to Payment →
            </button>
            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', marginTop: 8 }}>
              Secured by Razorpay
            </p>
          </div>
        )}
      </div>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '36px 24px 0' }}>

        {/* ── Status notices ── */}
        {isPending && (
          <>
            <Notice icon="🕐" accent
              title="Payment is not enabled yet"
              body="Your booking request is awaiting the owner's approval. Payment will only be enabled after the owner approves your request. This page checks for updates every 30 seconds automatically — no refresh needed." />
            <Notice icon="🔍"
              title="Want to check later?"
              body={<>You can check your booking status anytime at{' '}
                <Link to="/my-booking" style={{ color: GOLD }}>My Booking</Link>{' '}
                using your Booking ID <strong style={{ color: GOLD }}>{ref}</strong> and your phone number.
              </>} />
          </>
        )}

        {isApproved && (
          <Notice icon="✅" green
            title="Your booking is approved!"
            body="Great news! The owner has approved your booking. Click the 'Proceed to Payment' button above to complete your reservation. Payment is secured via Razorpay." />
        )}

        {isRejected && (
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '18px 20px', marginBottom: 14, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 22, flexShrink: 0 }}>❌</span>
            <div>
              <p style={{ color: RED, fontWeight: 600, fontSize: '0.85rem', marginBottom: 6 }}>Booking Rejected</p>
              {booking.rejection_reason ? (
                <p style={{ color: 'rgba(255,100,100,0.85)', fontSize: '0.82rem', lineHeight: 1.7 }}>
                  <strong>Reason:</strong> {booking.rejection_reason}
                </p>
              ) : (
                <p style={{ color: 'rgba(255,100,100,0.7)', fontSize: '0.82rem', lineHeight: 1.7 }}>
                  The owner did not provide a reason. Please contact the resort directly for more information.
                </p>
              )}
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem', marginTop: 8 }}>
                You can <Link to="/rooms" style={{ color: GOLD }}>browse other rooms</Link> and submit a new booking request.
              </p>
            </div>
          </div>
        )}

        <Notice icon="🪪"
          title="ID Verification Required at Check-in"
          body="ID verification is mandatory for all guests. Please carry a valid government-issued photo ID — Aadhaar Card, Passport, or Driving Licence. Guests without valid ID may be refused entry." />

        {/* ── Booking details ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 20, marginTop: 28 }}>
          <div style={{ background: NAVY_DEEP, border: '1px solid rgba(201,168,76,0.15)', borderRadius: 12, padding: '22px 24px' }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '0.95rem', fontWeight: 600, marginBottom: 16 }}>Room & Stay</h3>
            <Row label="Booking ID"  value={ref} gold />
            <Row label="Room"        value={`Room ${booking.room_number} — ${floorName}`} />
            <Row label="Type"        value={`${booking.beds}-Bed ${acLabel}${booking.balcony ? ' · Balcony' : ''}`} />
            <Row label="Check-in"    value={`${formatDate(booking.check_in)}, 12:00 PM`} />
            <Row label="Check-out"   value={`${formatDate(booking.check_out)}, 11:00 AM`} />
            <Row label="Duration"    value={`${nights} night${nights !== 1 ? 's' : ''}`} />
            <div style={{ padding: '14px 0 0', marginTop: 4, borderTop: '1px solid rgba(201,168,76,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem' }}>Total Amount</span>
              <span style={{ fontFamily: "'Playfair Display', serif", color: GOLD, fontSize: '1.3rem', fontWeight: 700 }}>
                ₹{Number(booking.total_amount).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div style={{ background: NAVY_DEEP, border: '1px solid rgba(201,168,76,0.15)', borderRadius: 12, padding: '22px 24px' }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '0.95rem', fontWeight: 600, marginBottom: 16 }}>Guest Information</h3>
            <Row label="Name"     value={booking.guest_name} />
            <Row label="Phone"    value={booking.guest_phone} />
            <Row label="Email"    value={booking.guest_email} />
            <Row label="Purpose"  value={booking.purpose_of_visit} />
            <Row label="Adults"   value={booking.num_adults} />
            <Row label="Children" value={booking.num_children} />
            <Row label="Status"   value={cfg.badgeText} gold />
            {booking.special_requests && (
              <div style={{ marginTop: 14, padding: 12, background: 'rgba(255,255,255,0.03)', borderRadius: 6 }}>
                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 9, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 6 }}>Special Requests</p>
                <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.8rem', lineHeight: 1.6 }}>{booking.special_requests}</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Actions ── */}
        <div style={{ textAlign: 'center', marginTop: 40, display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
          <Link to="/rooms" style={{ display: 'inline-block', border: '1px solid rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.6)', fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', padding: '12px 28px', borderRadius: 4, textDecoration: 'none' }}>
            Browse More Rooms
          </Link>
          <Link to="/" style={{ display: 'inline-block', background: GOLD, color: NAVY, fontSize: 11, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', padding: '12px 28px', borderRadius: 4, textDecoration: 'none' }}>
            Return Home
          </Link>
        </div>
      </div>
    </div>
  )
}

function Notice({ icon, title, body, accent, green }) {
  const borderColor = green ? 'rgba(34,197,94,0.3)' : accent ? 'rgba(201,168,76,0.35)' : 'rgba(255,255,255,0.12)'
  const bgColor     = green ? 'rgba(34,197,94,0.07)' : accent ? 'rgba(201,168,76,0.07)' : 'rgba(255,255,255,0.04)'
  const titleColor  = green ? GREEN : accent ? GOLD : '#fff'
  const bodyColor   = green ? 'rgba(34,197,94,0.8)' : accent ? 'rgba(201,168,76,0.8)' : 'rgba(255,255,255,0.55)'
  return (
    <div style={{ background: bgColor, border: `1px solid ${borderColor}`, borderRadius: 10, padding: '18px 20px', marginBottom: 14, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
      <span style={{ fontSize: 22, flexShrink: 0, marginTop: 1 }}>{icon}</span>
      <div>
        {title && <p style={{ color: titleColor, fontWeight: 600, fontSize: '0.85rem', marginBottom: 6 }}>{title}</p>}
        <p style={{ color: bodyColor, fontSize: '0.82rem', lineHeight: 1.7 }}>{body}</p>
      </div>
    </div>
  )
}
