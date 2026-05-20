import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { GOLD, NAVY, NAVY_DEEP, FLOOR_NAMES, bookingRef, formatDate } from '../utils/booking'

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

function NoticeBox({ icon, title, body, accent }) {
  return (
    <div style={{
      background: accent ? 'rgba(201,168,76,0.07)' : 'rgba(255,255,255,0.04)',
      border: `1px solid ${accent ? 'rgba(201,168,76,0.35)' : 'rgba(255,255,255,0.12)'}`,
      borderRadius: 10, padding: '18px 20px', marginBottom: 14,
      display: 'flex', gap: 14, alignItems: 'flex-start',
    }}>
      <span style={{ fontSize: 22, flexShrink: 0, marginTop: 1 }}>{icon}</span>
      <div>
        {title && <p style={{ color: accent ? GOLD : '#fff', fontWeight: 600, fontSize: '0.85rem', marginBottom: 6 }}>{title}</p>}
        <p style={{ color: accent ? 'rgba(201,168,76,0.8)' : 'rgba(255,255,255,0.55)', fontSize: '0.82rem', lineHeight: 1.7 }}>{body}</p>
      </div>
    </div>
  )
}

export default function BookingConfirmation() {
  const { bookingId } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0 })
    fetch(`/api/bookings/${bookingId}`)
      .then(r => r.json())
      .then(d => { if (d.error) setError(d.error); else setBooking(d) })
      .catch(() => setError('Could not load booking details.'))
      .finally(() => setLoading(false))
  }, [bookingId])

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
        <p style={{ color: '#ef4444', fontSize: '0.9rem' }}>{error || 'Booking not found.'}</p>
        <Link to="/rooms" style={{ color: GOLD, fontSize: '0.85rem' }}>← Back to Rooms</Link>
      </div>
    )
  }

  const ref        = bookingRef(booking.id)
  const nights     = Math.max(0, (new Date(booking.check_out) - new Date(booking.check_in)) / 86400000)
  const floorName  = FLOOR_NAMES[booking.floor] || `Floor ${booking.floor}`
  const acLabel    = booking.ac ? 'Air Conditioned' : 'Non-AC'

  return (
    <div style={{ background: NAVY, minHeight: '100vh', paddingBottom: 80 }}>

      {/* ── Success banner ── */}
      <div style={{ background: 'rgba(201,168,76,0.06)', borderBottom: '1px solid rgba(201,168,76,0.18)', padding: '120px 24px 48px', textAlign: 'center' }}>
        <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(201,168,76,0.15)', border: '2px solid rgba(201,168,76,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28 }}>
          ✓
        </div>
        <p style={{ color: GOLD, fontSize: 10, letterSpacing: '4px', textTransform: 'uppercase', marginBottom: 12 }}>Request Received</p>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.8rem,4vw,2.6rem)', fontWeight: 700, color: '#fff', marginBottom: 14 }}>
          Booking Submitted
        </h1>
        <div className="gold-divider" style={{ marginBottom: 16 }} />

        {/* Booking ID */}
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem', marginBottom: 6 }}>Your Booking Reference</p>
        <p style={{ fontFamily: "'Playfair Display', serif", color: GOLD, fontSize: 'clamp(1.6rem,4vw,2.4rem)', fontWeight: 700, letterSpacing: '3px' }}>
          {ref}
        </p>

        {/* Status badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 16, background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.35)', borderRadius: 20, padding: '6px 18px' }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: GOLD, display: 'inline-block' }} />
          <span style={{ color: GOLD, fontSize: '0.78rem', fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase' }}>
            Pending Owner Approval
          </span>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '36px 24px 0' }}>

        {/* ── Important notices ── */}
        <NoticeBox
          icon="🕐" accent
          title="Payment is not enabled yet"
          body="Your booking request is awaiting the owner's approval. Payment will only be enabled after the owner approves your request. You will be notified by email once approved or rejected. Please do not attempt to pay before receiving confirmation."
        />
        <NoticeBox
          icon="🪪"
          title="ID Verification Required at Check-in"
          body="ID verification is mandatory for all guests at check-in. Please carry a valid government-issued photo ID — Aadhaar Card, Passport, or Driving Licence. Guests without valid ID may be refused entry."
        />

        {/* ── Booking details ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 20, marginTop: 28 }}>

          {/* Room & Stay */}
          <div style={{ background: NAVY_DEEP, border: '1px solid rgba(201,168,76,0.15)', borderRadius: 12, padding: '22px 24px' }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '0.95rem', fontWeight: 600, marginBottom: 16 }}>Room & Stay</h3>
            <Row label="Booking ID"   value={ref} gold />
            <Row label="Room"         value={`Room ${booking.room_number} — ${floorName}`} />
            <Row label="Type"         value={`${booking.beds}-Bed ${acLabel}${booking.balcony ? ' · Balcony' : ''}`} />
            <Row label="Check-in"     value={`${formatDate(booking.check_in)}, 12:00 PM`} />
            <Row label="Check-out"    value={`${formatDate(booking.check_out)}, 11:00 AM`} />
            <Row label="Duration"     value={`${nights} night${nights !== 1 ? 's' : ''}`} />
            <div style={{ padding: '14px 0 0', marginTop: 4, borderTop: '1px solid rgba(201,168,76,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem' }}>Total Amount</span>
              <span style={{ fontFamily: "'Playfair Display', serif", color: GOLD, fontSize: '1.3rem', fontWeight: 700 }}>
                ₹{Number(booking.total_amount).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Guest Info */}
          <div style={{ background: NAVY_DEEP, border: '1px solid rgba(201,168,76,0.15)', borderRadius: 12, padding: '22px 24px' }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '0.95rem', fontWeight: 600, marginBottom: 16 }}>Guest Information</h3>
            <Row label="Name"       value={booking.guest_name} />
            <Row label="Phone"      value={booking.guest_phone} />
            <Row label="Email"      value={booking.guest_email} />
            <Row label="Purpose"    value={booking.purpose_of_visit} />
            <Row label="Adults"     value={booking.num_adults} />
            <Row label="Children"   value={booking.num_children} />
            <Row label="Status"     value="Pending Owner Approval" gold />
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
          <Link to="/rooms"
            style={{ display: 'inline-block', border: '1px solid rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.6)', fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', padding: '12px 28px', borderRadius: 4, textDecoration: 'none', transition: 'all .2s' }}>
            Browse More Rooms
          </Link>
          <Link to="/"
            style={{ display: 'inline-block', background: GOLD, color: NAVY, fontSize: 11, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', padding: '12px 28px', borderRadius: 4, textDecoration: 'none' }}>
            Return Home
          </Link>
        </div>
      </div>
    </div>
  )
}
