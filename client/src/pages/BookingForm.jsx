import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom'
import { rooms as staticRooms } from '../data/rooms'
import {
  GOLD, GOLD_LT, NAVY, NAVY_DEEP, RED,
  FLOOR_NAMES, PURPOSES, OCCUPANCY, nightsCount,
} from '../utils/booking'

const today = new Date().toISOString().split('T')[0]

// ── Sub-components ────────────────────────────────────────────────────────────

function Label({ children }) {
  return (
    <label style={{ display: 'block', color: 'rgba(201,168,76,0.75)', fontSize: 10, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 7, fontWeight: 500 }}>
      {children}
    </label>
  )
}

function FieldError({ msg }) {
  if (!msg) return null
  return <p style={{ color: RED, fontSize: '0.75rem', marginTop: 5, lineHeight: 1.4 }}>⚠ {msg}</p>
}

function TextInput({ value, onChange, type = 'text', placeholder, min }) {
  const [focused, setFocused] = useState(false)
  return (
    <input
      type={type} value={value} placeholder={placeholder} min={min}
      onChange={onChange}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        width: '100%', padding: '11px 14px',
        background: 'rgba(255,255,255,0.04)',
        border: `1px solid ${focused ? 'rgba(201,168,76,0.65)' : 'rgba(201,168,76,0.2)'}`,
        borderRadius: 6, color: '#fff', fontSize: '0.875rem',
        fontFamily: 'Inter, sans-serif', outline: 'none',
        transition: 'border-color .2s',
      }}
    />
  )
}

function SelectInput({ value, onChange, options, placeholder }) {
  const [focused, setFocused] = useState(false)
  return (
    <select
      value={value} onChange={onChange}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        width: '100%', padding: '11px 14px',
        background: '#0d1f3c',
        border: `1px solid ${focused ? 'rgba(201,168,76,0.65)' : 'rgba(201,168,76,0.2)'}`,
        borderRadius: 6, color: value ? '#fff' : 'rgba(255,255,255,0.35)',
        fontSize: '0.875rem', fontFamily: 'Inter, sans-serif',
        outline: 'none', cursor: 'pointer',
      }}
    >
      <option value="" disabled style={{ background: '#0d1f3c' }}>{placeholder}</option>
      {options.map(o => (
        <option key={o} value={o} style={{ background: '#0d1f3c', color: '#fff' }}>{o}</option>
      ))}
    </select>
  )
}

function Stepper({ value, min, max, onChange }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(201,168,76,0.22)', borderRadius: 6, overflow: 'hidden' }}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))}
        style={{ width: 40, height: 42, background: 'transparent', border: 'none', color: 'rgba(201,168,76,0.8)', fontSize: '1.3rem', cursor: 'pointer', lineHeight: 1, fontWeight: 300 }}>
        −
      </button>
      <span style={{ width: 36, textAlign: 'center', color: '#fff', fontSize: '0.9rem', fontWeight: 600 }}>
        {value}
      </span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))}
        style={{ width: 40, height: 42, background: 'transparent', border: 'none', color: 'rgba(201,168,76,0.8)', fontSize: '1.3rem', cursor: 'pointer', lineHeight: 1, fontWeight: 300 }}>
        +
      </button>
    </div>
  )
}

function Card({ title, subtitle, children }) {
  return (
    <div style={{ background: NAVY_DEEP, border: '1px solid rgba(201,168,76,0.12)', borderRadius: 12, padding: '28px 32px', marginBottom: 20 }}>
      {title && (
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '1.05rem', fontWeight: 600, marginBottom: subtitle ? 4 : 0 }}>{title}</h2>
          {subtitle && <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.78rem' }}>{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  )
}

function GoldBtn({ children, onClick, type = 'button', disabled }) {
  const [h, setH] = useState(false)
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      onMouseOver={() => setH(true)} onMouseOut={() => setH(false)}
      style={{
        background: disabled ? 'rgba(201,168,76,0.3)' : h ? GOLD_LT : GOLD,
        color: NAVY, fontWeight: 700, fontSize: 11,
        letterSpacing: '2px', textTransform: 'uppercase',
        padding: '14px 36px', borderRadius: 4, border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: !disabled && h ? '0 0 24px rgba(201,168,76,0.35)' : 'none',
        transition: 'all .2s',
      }}>
      {children}
    </button>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function BookingForm() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const room = staticRooms.find(r => r.id === parseInt(roomId))

  const [form, setForm] = useState(() => ({
    guest_name: '', phone: '', email: '',
    check_in: '', check_out: '', purpose: '',
    num_adults: 1, num_children: 0, special_requests: '',
    // Restore form if user came back from summary page
    ...(location.state?.restoreForm || {}),
  }))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!room) navigate('/rooms', { replace: true })
    window.scrollTo({ top: 0 })
  }, [])

  if (!room) return null

  const limits = OCCUPANCY[room.beds]
  const nights = nightsCount(form.check_in, form.check_out)
  const total  = nights * room.price

  const minCheckout = form.check_in
    ? new Date(new Date(form.check_in).getTime() + 86400000).toISOString().split('T')[0]
    : today

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: '' }))
  }

  function validate() {
    const e = {}
    if (!form.guest_name.trim())  e.guest_name = 'Full name is required'
    if (!form.phone.trim())       e.phone = 'Phone number is required'
    else if (!/^[+\d][\d\s\-]{6,14}$/.test(form.phone.trim()))
                                  e.phone = 'Enter a valid phone number'
    if (!form.email.trim())       e.email = 'Email address is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.check_in)           e.check_in = 'Check-in date is required'
    if (!form.check_out)          e.check_out = 'Check-out date is required'
    else if (form.check_in && form.check_out <= form.check_in)
                                  e.check_out = 'Check-out must be after check-in'
    if (!form.purpose)            e.purpose = 'Please select purpose of visit'
    if (form.num_adults < 1)      e.num_adults = 'At least 1 adult is required'
    if (form.num_adults > limits.adults)
      e.num_adults = `Maximum ${limits.adults} adult${limits.adults > 1 ? 's' : ''} allowed in a ${room.beds}-bed room`
    if (form.num_children > limits.children)
      e.num_children = `Maximum ${limits.children} ${limits.children === 1 ? 'child' : 'children'} allowed in a ${room.beds}-bed room`
    return e
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      const el = document.querySelector('[data-has-error]')
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    navigate('/booking/summary', { state: { room, formData: form, nights, total } })
  }

  const overAdults   = form.num_adults   > limits.adults
  const overChildren = form.num_children > limits.children

  return (
    <div style={{ background: NAVY, minHeight: '100vh', paddingBottom: 80 }}>

      {/* ── Page header ── */}
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '108px 24px 28px', textAlign: 'center' }}>
        <Link to="/rooms" style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.8rem', letterSpacing: '1px', display: 'inline-block', marginBottom: 24, textDecoration: 'none' }}>
          ← Back to Rooms
        </Link>
        <p style={{ color: GOLD, fontSize: 10, letterSpacing: '4px', textTransform: 'uppercase', marginBottom: 12 }}>Book Your Stay</p>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.8rem,4vw,2.6rem)', fontWeight: 700, color: '#fff', marginBottom: 14 }}>
          Room {room.number}
        </h1>
        <div className="gold-divider" style={{ marginBottom: 14 }} />
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>
          {FLOOR_NAMES[room.floor]} · {room.beds} {room.beds === 1 ? 'Bed' : 'Beds'} · {room.ac ? 'Air Conditioned' : 'Non-AC'}
          {room.balcony ? ' · Balcony Suite' : ''} · <span style={{ color: GOLD }}>₹{room.price.toLocaleString('en-IN')}/night</span>
        </p>
      </div>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 24px' }}>

        {/* ── Guest policy notice ── */}
        <div style={{ background: 'rgba(201,168,76,0.07)', border: '1px solid rgba(201,168,76,0.32)', borderRadius: 10, padding: '16px 20px', marginBottom: 24, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 20, flexShrink: 0, marginTop: 1 }}>⚠</span>
          <div>
            <p style={{ color: GOLD, fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: 4 }}>Guest Policy Notice</p>
            <p style={{ color: 'rgba(201,168,76,0.75)', fontSize: '0.8rem', lineHeight: 1.65 }}>
              Friends' Resort does <strong>not</strong> permit bookings for unmarried couples.
              Accepted purposes: <strong>Bachelor Trip</strong>, <strong>Family</strong>, and <strong>Married Couple</strong> only.
              Valid government-issued ID is mandatory for all guests at check-in.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>

          {/* ── Guest Information ── */}
          <Card title="Guest Information">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 18 }}>
              <div data-has-error={errors.guest_name || undefined}>
                <Label>Full Name *</Label>
                <TextInput value={form.guest_name} placeholder="Enter your full name"
                  onChange={e => set('guest_name', e.target.value)} />
                <FieldError msg={errors.guest_name} />
              </div>
              <div data-has-error={errors.phone || undefined}>
                <Label>Phone Number *</Label>
                <TextInput type="tel" value={form.phone} placeholder="+91 98765 43210"
                  onChange={e => set('phone', e.target.value)} />
                <FieldError msg={errors.phone} />
              </div>
              <div style={{ gridColumn: '1 / -1' }} data-has-error={errors.email || undefined}>
                <Label>Email Address *</Label>
                <TextInput type="email" value={form.email} placeholder="you@example.com"
                  onChange={e => set('email', e.target.value)} />
                <FieldError msg={errors.email} />
              </div>
            </div>
          </Card>

          {/* ── Stay Details ── */}
          <Card title="Stay Details">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 18, marginBottom: nights > 0 ? 18 : 0 }}>
              <div data-has-error={errors.check_in || undefined}>
                <Label>Check-in Date *</Label>
                <TextInput type="date" value={form.check_in} min={today}
                  onChange={e => {
                    set('check_in', e.target.value)
                    if (form.check_out && e.target.value >= form.check_out) set('check_out', '')
                  }} />
                <FieldError msg={errors.check_in} />
              </div>
              <div data-has-error={errors.check_out || undefined}>
                <Label>Check-out Date *</Label>
                <TextInput type="date" value={form.check_out} min={minCheckout}
                  onChange={e => set('check_out', e.target.value)} />
                <FieldError msg={errors.check_out} />
              </div>
              <div data-has-error={errors.purpose || undefined}>
                <Label>Purpose of Visit *</Label>
                <SelectInput value={form.purpose} placeholder="Select purpose…"
                  options={PURPOSES} onChange={e => set('purpose', e.target.value)} />
                <FieldError msg={errors.purpose} />
              </div>
            </div>

            {/* Live price preview */}
            {nights > 0 && (
              <div style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 6, padding: '11px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.85rem' }}>
                  {nights} night{nights !== 1 ? 's' : ''} × ₹{room.price.toLocaleString('en-IN')}
                </span>
                <span style={{ fontFamily: "'Playfair Display', serif", color: GOLD, fontSize: '1.15rem', fontWeight: 700 }}>
                  ₹{total.toLocaleString('en-IN')} total
                </span>
              </div>
            )}
          </Card>

          {/* ── Number of Guests ── */}
          <Card
            title="Number of Guests"
            subtitle={`This ${room.beds}-bed room accommodates up to ${limits.adults} adults and ${limits.children} ${limits.children === 1 ? 'child' : 'children'}`}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 24 }}>
              <div data-has-error={errors.num_adults || undefined}>
                <Label>Adults * (max {limits.adults})</Label>
                <Stepper value={form.num_adults} min={1} max={limits.adults + 2}
                  onChange={v => set('num_adults', v)} />
                <FieldError msg={errors.num_adults} />
              </div>
              <div data-has-error={errors.num_children || undefined}>
                <Label>Children (max {limits.children})</Label>
                <Stepper value={form.num_children} min={0} max={limits.children + 2}
                  onChange={v => set('num_children', v)} />
                <FieldError msg={errors.num_children} />
              </div>
            </div>

            {(overAdults || overChildren) && (
              <div style={{ marginTop: 18, background: 'rgba(239,68,68,0.09)', border: '1px solid rgba(239,68,68,0.32)', borderRadius: 8, padding: '12px 16px' }}>
                <p style={{ color: RED, fontSize: '0.82rem', lineHeight: 1.6 }}>
                  <strong>⛔ Occupancy limit exceeded.</strong>{' '}
                  This room cannot accommodate more than <strong>{limits.adults} adult{limits.adults > 1 ? 's' : ''}</strong> and{' '}
                  <strong>{limits.children} {limits.children === 1 ? 'child' : 'children'}</strong>.
                  Please reduce the guest count or{' '}
                  <Link to="/rooms" style={{ color: RED, textDecoration: 'underline' }}>choose a larger room</Link>.
                </p>
              </div>
            )}
          </Card>

          {/* ── Special Requests ── */}
          <Card title="Special Requests" subtitle="Optional — we'll do our best to accommodate">
            <textarea
              rows={3}
              value={form.special_requests}
              onChange={e => set('special_requests', e.target.value)}
              placeholder="Any special requirements, accessibility needs, dietary preferences, early check-in requests, etc."
              style={{
                width: '100%', resize: 'vertical', padding: '11px 14px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(201,168,76,0.2)',
                borderRadius: 6, color: '#fff', fontSize: '0.875rem',
                fontFamily: 'Inter, sans-serif', outline: 'none',
                lineHeight: 1.6,
              }}
            />
          </Card>

          {/* ── Actions ── */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 16, flexWrap: 'wrap', paddingTop: 4 }}>
            <Link to="/rooms" style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', textDecoration: 'none' }}>
              Cancel
            </Link>
            <GoldBtn type="submit">
              Review Booking →
            </GoldBtn>
          </div>

        </form>
      </div>
    </div>
  )
}
