import { useState } from 'react'
import { Link } from 'react-router-dom'
import { GOLD, NAVY, NAVY_DEEP, FLOOR_NAMES, bookingRef, formatDate, nightsCount } from '../utils/booking'
import { API_BASE } from '../utils/ownerApi'
// import { loadRazorpayScript, createOrder, verifyPayment } from '../utils/paymentApi'

const GREEN = '#22c55e'
const RED   = '#ef4444'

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

function statusConfig(status) {
  if (status === 'paid') return {
    bg:      'rgba(34,197,94,0.1)',
    border:  'rgba(34,197,94,0.35)',
    dot:     GREEN,
    color:   GREEN,
    label:   'Payment Confirmed',
    icon:    '🎉',
  }
  if (status === 'approved') return {
    bg:      'rgba(34,197,94,0.1)',
    border:  'rgba(34,197,94,0.35)',
    dot:     GREEN,
    color:   GREEN,
    label:   'Approved — You can now pay!',
    icon:    '✅',
  }
  if (status === 'rejected') return {
    bg:      'rgba(239,68,68,0.1)',
    border:  'rgba(239,68,68,0.35)',
    dot:     RED,
    color:   RED,
    label:   'Booking Rejected',
    icon:    '❌',
  }
  return {
    bg:      'rgba(201,168,76,0.1)',
    border:  'rgba(201,168,76,0.35)',
    dot:     GOLD,
    color:   GOLD,
    label:   'Awaiting Owner Approval',
    icon:    '🕐',
  }
}

export default function MyBooking() {
  const [ref, setRef]       = useState('')
  const [phone, setPhone]   = useState('')
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const [payState, setPayState] = useState('idle') // 'idle' | 'loading' | 'success' | 'error'
  const [payError, setPayError] = useState('')

  // async function handlePay() {
  //   setPayState('loading')
  //   setPayError('')
  //   try {
  //     await loadRazorpayScript()
  //     const order = await createOrder(booking.id, phone)
  //     await new Promise((resolve, reject) => {
  //       const rzp = new window.Razorpay({
  //         key:         order.keyId,
  //         amount:      order.amount,
  //         currency:    order.currency,
  //         order_id:    order.orderId,
  //         name:        "Friends' Resort",
  //         description: `Booking ${bookingRef(booking.id)}`,
  //         prefill: {
  //           name:    booking.guest_name,
  //           email:   booking.guest_email,
  //           contact: booking.guest_phone,
  //         },
  //         theme: { color: '#c9a84c' },
  //         handler: async (response) => {
  //           try {
  //             await verifyPayment({
  //               razorpay_order_id:   response.razorpay_order_id,
  //               razorpay_payment_id: response.razorpay_payment_id,
  //               razorpay_signature:  response.razorpay_signature,
  //               bookingId:           booking.id,
  //             })
  //             setBooking(b => ({ ...b, status: 'paid' }))
  //             setPayState('success')
  //             resolve()
  //           } catch (err) {
  //             reject(err)
  //           }
  //         },
  //         modal: {
  //           ondismiss: () => {
  //             setPayState('idle')
  //             resolve()
  //           },
  //         },
  //       })
  //       rzp.open()
  //     })
  //   } catch (err) {
  //     setPayError(err.message || 'Payment failed. Please try again.')
  //     setPayState('error')
  //   }
  // }

  async function lookup(e) {
    e.preventDefault()
    setError(''); setBooking(null); setLoading(true)
    try {
      const params = new URLSearchParams({ ref: ref.trim(), phone: phone.trim() })
      const res = await fetch(`${API_BASE}/api/bookings/lookup?${params}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Lookup failed')
      setBooking(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const sc = booking ? statusConfig(booking.status) : null
  const nights = booking ? nightsCount(booking.check_in, booking.check_out) : 0

  return (
    <div style={{ background: NAVY, minHeight: '100vh', paddingBottom: 80 }}>

      {/* ── Header ── */}
      <div style={{ padding: '120px 24px 48px', textAlign: 'center', borderBottom: '1px solid rgba(201,168,76,0.1)', background: 'rgba(201,168,76,0.03)' }}>
        <p style={{ color: GOLD, fontSize: 10, letterSpacing: '4px', textTransform: 'uppercase', marginBottom: 12 }}>No Account Needed</p>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(2rem,5vw,3rem)', fontWeight: 700, color: '#fff', marginBottom: 14 }}>
          Check My Booking
        </h1>
        <div className="gold-divider" style={{ marginBottom: 14 }} />
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.875rem', maxWidth: 440, margin: '0 auto' }}>
          Enter your booking reference and the phone number you used when booking.
        </p>
      </div>

      <div style={{ maxWidth: 560, margin: '0 auto', padding: '40px 24px 0' }}>

        {/* ── Lookup form ── */}
        <form onSubmit={lookup} style={{ background: NAVY_DEEP, border: '1px solid rgba(201,168,76,0.15)', borderRadius: 12, padding: '28px 32px', marginBottom: 28 }}>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', color: 'rgba(201,168,76,0.75)', fontSize: 10, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 8 }}>
              Booking Reference *
            </label>
            <input
              type="text" value={ref} required
              onChange={e => setRef(e.target.value)}
              placeholder="FR-000002"
              style={inputStyle}
            />
            <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.72rem', marginTop: 5 }}>
              Found on your booking confirmation page
            </p>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', color: 'rgba(201,168,76,0.75)', fontSize: 10, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 8 }}>
              Phone Number *
            </label>
            <input
              type="tel" value={phone} required
              onChange={e => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              style={inputStyle}
            />
            <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.72rem', marginTop: 5 }}>
              The number you provided during booking
            </p>
          </div>

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 7, padding: '10px 14px', marginBottom: 18 }}>
              <p style={{ color: RED, fontSize: '0.82rem' }}>⚠ {error}</p>
            </div>
          )}

          <button type="submit" disabled={loading || !ref.trim() || !phone.trim()}
            style={{
              width: '100%', padding: '13px 0',
              background: loading || !ref.trim() || !phone.trim() ? 'rgba(201,168,76,0.3)' : GOLD,
              color: NAVY, fontWeight: 700, fontSize: 11,
              letterSpacing: '2.5px', textTransform: 'uppercase',
              borderRadius: 5, border: 'none',
              cursor: loading || !ref.trim() || !phone.trim() ? 'not-allowed' : 'pointer',
              transition: 'background .2s',
            }}>
            {loading ? 'Looking up…' : 'Find My Booking'}
          </button>
        </form>

        {/* ── Results ── */}
        {booking && sc && (
          <div>
            {/* Status banner */}
            <div style={{ background: sc.bg, border: `1px solid ${sc.border}`, borderRadius: 12, padding: '20px 24px', marginBottom: 20, textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 10 }}>{sc.icon}</div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: sc.bg, border: `1px solid ${sc.border}`, borderRadius: 20, padding: '6px 18px', marginBottom: booking.status === 'approved' ? 16 : 0 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: sc.dot, display: 'inline-block' }} />
                <span style={{ color: sc.color, fontSize: '0.82rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>
                  {sc.label}
                </span>
              </div>

              {/* Approved → Payment coming soon notice */}
              {booking.status === 'approved' && (
                <div style={{ marginTop: 4 }}>
                  <div style={{
                    background: 'rgba(201,168,76,0.08)',
                    border: '1px solid rgba(201,168,76,0.3)',
                    borderRadius: 8, padding: '14px 18px',
                    textAlign: 'center',
                  }}>
                    <p style={{ color: GOLD, fontWeight: 700, fontSize: '0.88rem', marginBottom: 6 }}>
                      Payment gateway is currently under progress. We will update you soon!
                    </p>
                    <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem' }}>
                      Until then, please contact the owner directly to confirm your booking.
                    </p>
                  </div>
                </div>
              )}

              {/* Paid → confirmation */}
              {booking.status === 'paid' && (
                <div>
                  <p style={{ color: GREEN, fontSize: '0.88rem', fontWeight: 600, marginTop: 8 }}>
                    Your payment was received. See you at the resort!
                  </p>
                </div>
              )}

              {/* Rejected → show reason */}
              {booking.status === 'rejected' && booking.rejection_reason && (
                <div style={{ marginTop: 12, padding: '10px 16px', background: 'rgba(239,68,68,0.08)', borderRadius: 7, textAlign: 'left' }}>
                  <p style={{ color: 'rgba(255,120,120,0.7)', fontSize: 9, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 4 }}>Rejection Reason</p>
                  <p style={{ color: 'rgba(255,120,120,0.9)', fontSize: '0.82rem', lineHeight: 1.6 }}>{booking.rejection_reason}</p>
                </div>
              )}
              {booking.status === 'rejected' && !booking.rejection_reason && (
                <p style={{ color: 'rgba(255,100,100,0.6)', fontSize: '0.78rem', marginTop: 8 }}>
                  No reason provided. Please contact the resort for more information.
                </p>
              )}

              {/* Pending → reassurance */}
              {booking.status === 'pending' && (
                <p style={{ color: 'rgba(201,168,76,0.6)', fontSize: '0.78rem', marginTop: 10 }}>
                  The owner will review your request shortly. Check back here anytime.
                </p>
              )}
            </div>

            {/* Booking details card */}
            <div style={{ background: NAVY_DEEP, border: '1px solid rgba(201,168,76,0.15)', borderRadius: 12, padding: '22px 24px', marginBottom: 20 }}>
              <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '0.95rem', fontWeight: 600, marginBottom: 16 }}>Booking Details</h3>
              <Row label="Booking ID"   value={bookingRef(booking.id)} gold />
              <Row label="Room"         value={`Room ${booking.room_number} — ${FLOOR_NAMES[booking.floor] || `Floor ${booking.floor}`}`} />
              <Row label="Type"         value={`${booking.beds}-Bed ${booking.ac ? 'AC' : 'Non-AC'}${booking.balcony ? ' · Balcony' : ''}`} />
              <Row label="Check-in"     value={`${formatDate(booking.check_in)}, 12:00 PM`} />
              <Row label="Check-out"    value={`${formatDate(booking.check_out)}, 11:00 AM`} />
              <Row label="Duration"     value={`${nights} night${nights !== 1 ? 's' : ''}`} />
              <Row label="Guest Name"   value={booking.guest_name} />
              <Row label="Purpose"      value={booking.purpose_of_visit} />
              <Row label="Adults"       value={booking.num_adults} />
              <Row label="Children"     value={booking.num_children} />
              <div style={{ padding: '14px 0 0', marginTop: 4, borderTop: '1px solid rgba(201,168,76,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem' }}>Total Amount</span>
                <span style={{ fontFamily: "'Playfair Display', serif", color: GOLD, fontSize: '1.3rem', fontWeight: 700 }}>
                  ₹{Number(booking.total_amount).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* ID notice */}
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '14px 18px', display: 'flex', gap: 12, marginBottom: 20 }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>🪪</span>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem', lineHeight: 1.6 }}>
                Valid government-issued ID (Aadhaar, Passport, or Driving Licence) is mandatory at check-in.
              </p>
            </div>

            {/* Look up another */}
            <div style={{ textAlign: 'center' }}>
              <button onClick={() => { setBooking(null); setRef(''); setPhone('') }}
                style={{ background: 'none', border: 'none', color: 'rgba(201,168,76,0.6)', fontSize: '0.82rem', cursor: 'pointer', textDecoration: 'underline' }}>
                Look up a different booking
              </button>
            </div>
          </div>
        )}

        {/* Help text when no result yet */}
        {!booking && !error && (
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.8rem' }}>
            <p>Your Booking ID looks like <span style={{ color: GOLD, fontFamily: 'monospace' }}>FR-000001</span></p>
            <p style={{ marginTop: 6 }}>It was shown on your confirmation page after booking.</p>
            <p style={{ marginTop: 16 }}>
              Don't have a booking yet?{' '}
              <Link to="/rooms" style={{ color: GOLD }}>Browse our rooms →</Link>
            </p>
          </div>
        )}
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
  outline: 'none', boxSizing: 'border-box',
}
