import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { GOLD, GOLD_LT, NAVY, NAVY_DEEP, RED, FLOOR_NAMES, bookingRef, formatDate } from '../utils/booking'
import { API_BASE } from '../utils/ownerApi'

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

function GoldBtn({ children, onClick, disabled, loading }) {
  const [h, setH] = useState(false)
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseOver={() => setH(true)} onMouseOut={() => setH(false)}
      style={{
        background: disabled ? 'rgba(201,168,76,0.3)' : h ? GOLD_LT : GOLD,
        color: NAVY, fontWeight: 700, fontSize: 11,
        letterSpacing: '2px', textTransform: 'uppercase',
        padding: '14px 36px', borderRadius: 4, border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: !disabled && h ? '0 0 24px rgba(201,168,76,0.35)' : 'none',
        transition: 'all .2s', minWidth: 200,
      }}>
      {loading ? 'Submitting…' : children}
    </button>
  )
}

export default function BookingSummary() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    if (!state?.room) navigate('/rooms', { replace: true })
    window.scrollTo({ top: 0 })
  }, [])

  if (!state?.room) return null

  const { room, formData, nights, total } = state

  function goBack() {
    // Return to form with data pre-filled
    navigate(`/book/${room.id}`, { state: { restoreForm: formData } })
  }

  async function submitBooking() {
    setSubmitting(true)
    setApiError('')
    try {
      const res = await fetch(`${API_BASE}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_id:          room.id,
          guest_name:       formData.guest_name,
          guest_email:      formData.email,
          guest_phone:      formData.phone,
          check_in:         formData.check_in,
          check_out:        formData.check_out,
          total_amount:     total,
          purpose_of_visit: formData.purpose,
          num_adults:       formData.num_adults,
          num_children:     formData.num_children,
          special_requests: formData.special_requests,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Booking failed')
      navigate(`/booking/confirmation/${data.id}`, { replace: true })
    } catch (err) {
      setApiError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div style={{ background: NAVY, minHeight: '100vh', paddingBottom: 80 }}>

      {/* ── Header ── */}
      <div style={{ maxWidth: 820, margin: '0 auto', padding: '108px 24px 32px', textAlign: 'center' }}>
        <p style={{ color: GOLD, fontSize: 10, letterSpacing: '4px', textTransform: 'uppercase', marginBottom: 12 }}>Almost There</p>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.8rem,4vw,2.6rem)', fontWeight: 700, color: '#fff', marginBottom: 14 }}>
          Review Your Booking
        </h1>
        <div className="gold-divider" style={{ marginBottom: 14 }} />
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>
          Please confirm all details before submitting your booking request.
        </p>
      </div>

      <div style={{ maxWidth: 820, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: 20 }}>

          {/* ── Left: Room details ── */}
          <div>
            <div style={{ background: NAVY_DEEP, border: '1px solid rgba(201,168,76,0.15)', borderRadius: 12, overflow: 'hidden', marginBottom: 20 }}>
              {/* Room image banner */}
              <div style={{
                height: 140,
                background: 'linear-gradient(145deg, #0a1628 0%, #1a3a6e 55%, #0d2550 100%)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative',
              }}>
                <div style={{ position: 'absolute', inset: 0, opacity: 0.06, backgroundImage: `linear-gradient(rgba(201,168,76,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,.6) 1px, transparent 1px)`, backgroundSize: '28px 28px' }} />
                <p style={{ position: 'relative', fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '2rem', fontWeight: 700 }}>
                  Room {room.number}
                </p>
                {room.balcony && (
                  <span style={{ position: 'relative', color: GOLD, fontSize: 10, letterSpacing: '2px', marginTop: 4 }}>✦ Balcony Suite</span>
                )}
              </div>
              <div style={{ padding: '20px 24px' }}>
                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 9, letterSpacing: '3px', textTransform: 'uppercase', marginBottom: 8 }}>
                  {FLOOR_NAMES[room.floor]}
                </p>
                <Row label="Room Type"   value={`${room.beds}-Bed ${room.ac ? 'AC' : 'Non-AC'}`} />
                <Row label="Check-in"    value={`${formatDate(formData.check_in)}, 12:00 PM`} />
                <Row label="Check-out"   value={`${formatDate(formData.check_out)}, 11:00 AM`} />
                <Row label="Duration"    value={`${nights} night${nights !== 1 ? 's' : ''}`} />
              </div>
            </div>

            {/* Price breakdown */}
            <div style={{ background: NAVY_DEEP, border: '1px solid rgba(201,168,76,0.15)', borderRadius: 12, padding: '20px 24px' }}>
              <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '0.95rem', fontWeight: 600, marginBottom: 16 }}>Price Breakdown</h3>
              <Row label="Rate"       value={`₹${room.price.toLocaleString('en-IN')} / night`} />
              <Row label="Nights"     value={`× ${nights}`} />
              <div style={{ padding: '14px 0 0', marginTop: 4, borderTop: '1px solid rgba(201,168,76,0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem', letterSpacing: '1px', textTransform: 'uppercase' }}>Total Amount</span>
                <span style={{ fontFamily: "'Playfair Display', serif", color: GOLD, fontSize: '1.5rem', fontWeight: 700 }}>
                  ₹{total.toLocaleString('en-IN')}
                </span>
              </div>
              <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.72rem', marginTop: 10, lineHeight: 1.5 }}>
                Payment is collected only after the owner approves your booking request.
              </p>
            </div>
          </div>

          {/* ── Right: Guest details ── */}
          <div>
            <div style={{ background: NAVY_DEEP, border: '1px solid rgba(201,168,76,0.15)', borderRadius: 12, padding: '24px', marginBottom: 20 }}>
              <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '0.95rem', fontWeight: 600, marginBottom: 16 }}>Guest Details</h3>
              <Row label="Name"    value={formData.guest_name} />
              <Row label="Phone"   value={formData.phone} />
              <Row label="Email"   value={formData.email} />
              <Row label="Purpose" value={formData.purpose} />
              <Row label="Adults"  value={formData.num_adults} />
              <Row label="Children" value={formData.num_children} />
              {formData.special_requests && (
                <div style={{ marginTop: 14, padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: 6, border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 9, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 6 }}>Special Requests</p>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', lineHeight: 1.6 }}>{formData.special_requests}</p>
                </div>
              )}
            </div>

            {/* What happens next */}
            <div style={{ background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.25)', borderRadius: 12, padding: '20px 24px' }}>
              <p style={{ color: GOLD, fontSize: 10, letterSpacing: '2.5px', textTransform: 'uppercase', marginBottom: 10, fontWeight: 600 }}>What Happens Next</p>
              {[
                { n: '1', t: 'Submit Request',   d: 'Your booking request is sent to the owner.' },
                { n: '2', t: 'Owner Reviews',    d: 'The owner approves or rejects within 24 hours.' },
                { n: '3', t: 'Payment Enabled',  d: 'Payment link is activated after approval.' },
                { n: '4', t: 'Confirmed Stay',   d: 'Booking is confirmed upon payment.' },
              ].map(s => (
                <div key={s.n} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                  <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(201,168,76,0.2)', border: '1px solid rgba(201,168,76,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: GOLD, fontWeight: 700, flexShrink: 0, marginTop: 1 }}>{s.n}</span>
                  <div>
                    <p style={{ color: '#fff', fontSize: '0.8rem', fontWeight: 600, marginBottom: 2 }}>{s.t}</p>
                    <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', lineHeight: 1.5 }}>{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── API error ── */}
        {apiError && (
          <div style={{ margin: '20px 0', padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8 }}>
            <p style={{ color: RED, fontSize: '0.85rem' }}>⚠ {apiError}</p>
          </div>
        )}

        {/* ── Actions ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginTop: 28, paddingTop: 8 }}>
          <button onClick={goBack}
            style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, padding: 0 }}>
            ← Go Back
          </button>
          <GoldBtn onClick={submitBooking} disabled={submitting} loading={submitting}>
            Submit Booking Request
          </GoldBtn>
        </div>
      </div>
    </div>
  )
}
