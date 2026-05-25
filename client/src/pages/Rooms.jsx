import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import FadeImage from '../components/FadeImage'
import { API_BASE } from '../utils/ownerApi'

const GOLD     = '#c9a84c'
const GOLD_LT  = '#e0c472'
const NAVY     = '#0a1628'
const NAVY_DEEP = '#060e1a'
const GREEN    = '#22c55e'
const RED      = '#ef4444'

const FLOOR_NAMES = { 1: 'Ground Floor', 2: 'Second Floor', 3: 'Third Floor' }

const CARD_FALLBACK = {
  1: 'linear-gradient(145deg, #0a1628 0%, #1a3a6e 55%, #0d2550 100%)',
  2: 'linear-gradient(145deg, #0d1f3c 0%, #1a3060 55%, #162b50 100%)',
  3: 'linear-gradient(145deg, #060e1a 0%, #0d1f3c 55%, #0a1a30 100%)',
}

const IMG_POOLS = {
  balcony: ['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80'],
  beds1: [
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
    'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=800&q=80',
  ],
  beds2: [
    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80',
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
  ],
  beds3: [
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80',
    'https://images.unsplash.com/photo-1568495248636-6432b97bd949?w=800&q=80',
  ],
}

function getRoomImage(room) {
  if (room.balcony) return IMG_POOLS.balcony[0]
  const pool = IMG_POOLS[`beds${room.beds}`] ?? IMG_POOLS.beds2
  return pool[room.room_number % pool.length]
}

function RoomCard({ room, datesSelected }) {
  const [hovered, setHovered] = useState(false)
  const navigate = useNavigate()
  const isBooked  = datesSelected && !room.available
  const acBool     = !!room.ac
  const balconyBool = !!room.balcony

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: NAVY_DEEP,
        border: `1px solid ${isBooked ? 'rgba(239,68,68,0.2)' : hovered ? 'rgba(201,168,76,0.35)' : 'rgba(201,168,76,0.1)'}`,
        borderRadius: 12,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transform: hovered && !isBooked ? 'translateY(-8px)' : 'translateY(0)',
        boxShadow: hovered && !isBooked
          ? '0 24px 60px rgba(201,168,76,0.14), 0 8px 24px rgba(0,0,0,0.45)'
          : '0 2px 12px rgba(0,0,0,0.3)',
        transition: 'transform .3s ease, box-shadow .3s ease, border-color .3s ease',
        opacity: isBooked ? 0.75 : 1,
      }}
    >
      {/* Image area */}
      <div style={{ position: 'relative', height: 200, flexShrink: 0, overflow: 'hidden' }}>
        <FadeImage
          src={getRoomImage(room)}
          alt={`Room ${room.room_number}`}
          fallback={CARD_FALLBACK[room.floor]}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(6,14,26,0.3) 0%, transparent 40%, rgba(6,14,26,0.15) 100%)', zIndex: 2 }} />
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at center, rgba(201,168,76,${hovered && !isBooked ? 0.18 : 0}) 0%, transparent 65%)`, transition: 'background .35s', zIndex: 3 }} />

        {/* Availability badge — only shown when dates are selected */}
        {datesSelected ? (
          <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 5 }}>
            <span style={{
              background: isBooked ? 'rgba(239,68,68,0.9)' : 'rgba(34,197,94,0.9)',
              color: '#fff', fontSize: 9, fontWeight: 700,
              padding: '3px 9px', borderRadius: 3, letterSpacing: '2px',
              textTransform: 'uppercase', backdropFilter: 'blur(4px)',
            }}>
              {isBooked ? '✕ Booked' : '✓ Available'}
            </span>
          </div>
        ) : (
          <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 4 }}>
            {acBool ? (
              <span style={{ background: GOLD, color: NAVY, fontSize: 9, fontWeight: 700, padding: '3px 8px', borderRadius: 3, letterSpacing: '2px', textTransform: 'uppercase' }}>AC</span>
            ) : (
              <span style={{ background: 'rgba(6,14,26,0.75)', color: 'rgba(255,255,255,0.82)', fontSize: 9, fontWeight: 600, padding: '3px 8px', borderRadius: 3, letterSpacing: '2px', textTransform: 'uppercase', border: '1px solid rgba(255,255,255,0.22)', backdropFilter: 'blur(4px)' }}>Non-AC</span>
            )}
          </div>
        )}

        {/* Room number */}
        <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 4 }}>
          <span style={{ background: 'rgba(6,14,26,0.82)', color: GOLD, fontSize: 9, fontWeight: 600, padding: '3px 8px', borderRadius: 3, letterSpacing: '2px', border: `1px solid rgba(201,168,76,0.38)`, backdropFilter: 'blur(4px)' }}>
            #{room.room_number}
          </span>
        </div>

        {/* Balcony badge */}
        {balconyBool && (
          <div style={{ position: 'absolute', bottom: 12, right: 12, zIndex: 4 }}>
            <span style={{ background: 'rgba(201,168,76,0.22)', color: GOLD, fontSize: 9, padding: '3px 9px', borderRadius: 3, border: `1px solid rgba(201,168,76,0.45)`, letterSpacing: '1.5px', backdropFilter: 'blur(4px)' }}>
              ✦ Balcony
            </span>
          </div>
        )}
      </div>

      {/* Card body */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px 22px 22px' }}>
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 9, letterSpacing: '3px', textTransform: 'uppercase', marginBottom: 6 }}>
          {FLOOR_NAMES[room.floor]}
        </p>
        <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '1.05rem', fontWeight: 600, marginBottom: 4 }}>
          Room {room.room_number}
          {balconyBool && <span style={{ color: GOLD, fontSize: '0.7rem', marginLeft: 8, fontStyle: 'italic', fontWeight: 400 }}>Featured</span>}
        </h3>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', marginBottom: 18, lineHeight: 1.5 }}>
          {room.beds} {room.beds === 1 ? 'Bed' : 'Beds'} &nbsp;·&nbsp; {acBool ? 'Air Conditioned' : 'Non-AC'}
          {balconyBool ? ' · Balcony Suite' : ''}
        </p>

        <div style={{ marginTop: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 9, letterSpacing: '2px', textTransform: 'uppercase', display: 'block' }}>From</span>
              <span style={{ fontFamily: "'Playfair Display', serif", color: isBooked ? 'rgba(255,255,255,0.3)' : GOLD, fontSize: '1.7rem', fontWeight: 700, lineHeight: 1 }}>
                ₹{Number(room.price_night).toLocaleString('en-IN')}
              </span>
              <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 9, letterSpacing: '1px', display: 'block' }}>per night</span>
            </div>
            {datesSelected && isBooked && (
              <span style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: RED, fontSize: 9, fontWeight: 700, padding: '4px 10px', borderRadius: 4, letterSpacing: '1px', textTransform: 'uppercase' }}>
                Unavailable
              </span>
            )}
          </div>

          <button
            onClick={() => !isBooked && navigate(`/book/${room.id}`)}
            disabled={isBooked}
            style={{
              width: '100%',
              background: isBooked ? 'rgba(239,68,68,0.08)' : hovered ? GOLD_LT : GOLD,
              color: isBooked ? RED : NAVY,
              fontWeight: 700, fontSize: 11,
              letterSpacing: '2.5px', textTransform: 'uppercase',
              padding: '12px 0', borderRadius: 4,
              border: isBooked ? '1px solid rgba(239,68,68,0.25)' : 'none',
              cursor: isBooked ? 'not-allowed' : 'pointer',
              boxShadow: hovered && !isBooked ? '0 4px 20px rgba(201,168,76,0.35)' : 'none',
              transition: 'background .2s, box-shadow .2s',
            }}
          >
            {isBooked ? 'Booked for These Dates' : 'Book Now'}
          </button>
        </div>
      </div>
    </article>
  )
}

export default function Rooms() {
  const [rooms, setRooms]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [checkIn, setCheckIn]     = useState('')
  const [checkOut, setCheckOut]   = useState('')
  const [acFilter, setAcFilter]   = useState('all')
  const [floorFilter, setFloorFilter] = useState('all')

  const today = new Date().toISOString().split('T')[0]

  const minCheckOut = checkIn
    ? (() => { const d = new Date(checkIn + 'T00:00:00'); d.setDate(d.getDate() + 1); return d.toISOString().split('T')[0] })()
    : today

  const datesSelected = !!(checkIn && checkOut)

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (checkIn && checkOut) {
      params.set('check_in', checkIn)
      params.set('check_out', checkOut)
    }
    fetch(`${API_BASE}/api/rooms?${params}`)
      .then(r => r.json())
      .then(data => { setRooms(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => { setRooms([]); setLoading(false) })
  }, [checkIn, checkOut])

  function handleCheckInChange(val) {
    setCheckIn(val)
    if (checkOut && checkOut <= val) setCheckOut('')
  }

  const filtered = rooms.filter(r => {
    const acOk    = acFilter === 'all' || (acFilter === 'ac' && r.ac) || (acFilter === 'nonac' && !r.ac)
    const floorOk = floorFilter === 'all' || r.floor === Number(floorFilter)
    return acOk && floorOk
  })

  const availableCount = datesSelected ? filtered.filter(r => r.available).length : filtered.length
  const bookedCount    = datesSelected ? filtered.filter(r => !r.available).length : 0

  const dateInputStyle = {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(201,168,76,0.25)',
    borderRadius: 6, color: '#fff',
    fontSize: '0.85rem', padding: '9px 12px',
    outline: 'none', colorScheme: 'dark',
    fontFamily: 'Inter, sans-serif',
  }

  return (
    <div style={{ background: NAVY, minHeight: '100vh' }}>

      {/* Page header */}
      <div style={{ position: 'relative', paddingTop: 132, paddingBottom: 48, textAlign: 'center', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center top, rgba(201,168,76,0.07) 0%, transparent 60%)' }} />
        <p style={{ position: 'relative', color: GOLD, fontSize: 10, letterSpacing: '4px', textTransform: 'uppercase', marginBottom: 14 }}>Explore</p>
        <h1 style={{ position: 'relative', fontFamily: "'Playfair Display', serif", fontSize: 'clamp(2.6rem,7vw,4.5rem)', fontWeight: 700, color: '#fff', marginBottom: 18 }}>
          Our Rooms
        </h1>
        <div className="gold-divider" style={{ marginBottom: 20 }} />
        <p style={{ position: 'relative', color: 'rgba(255,255,255,0.4)', fontSize: '0.875rem', maxWidth: 400, margin: '0 auto' }}>
          30 beautifully appointed rooms across three floors, designed for your comfort.
        </p>
      </div>

      {/* ── Date availability picker ── */}
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '0 24px 32px' }}>
        <div style={{ background: 'rgba(201,168,76,0.05)', border: '1px solid rgba(201,168,76,0.15)', borderRadius: 10, padding: '20px 24px' }}>
          <p style={{ color: GOLD, fontSize: 9, letterSpacing: '3px', textTransform: 'uppercase', marginBottom: 14, textAlign: 'center' }}>
            Check Availability for Your Dates
          </p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'center' }}>
            <div style={{ flex: '1 1 180px' }}>
              <label style={{ display: 'block', color: 'rgba(201,168,76,0.7)', fontSize: 9, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 6 }}>
                Check-in
              </label>
              <input
                type="date" value={checkIn} min={today}
                onChange={e => handleCheckInChange(e.target.value)}
                style={dateInputStyle}
              />
            </div>
            <div style={{ flex: '1 1 180px' }}>
              <label style={{ display: 'block', color: 'rgba(201,168,76,0.7)', fontSize: 9, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 6 }}>
                Check-out
              </label>
              <input
                type="date" value={checkOut} min={minCheckOut}
                onChange={e => setCheckOut(e.target.value)}
                style={dateInputStyle}
              />
            </div>
            {datesSelected && (
              <button
                onClick={() => { setCheckIn(''); setCheckOut('') }}
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.45)', borderRadius: 5, padding: '9px 14px', cursor: 'pointer', fontSize: 11, letterSpacing: '1px', textTransform: 'uppercase', whiteSpace: 'nowrap' }}
              >
                Clear Dates
              </button>
            )}
          </div>

          {datesSelected && !loading && (
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
              <span style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', color: GREEN, fontSize: 10, fontWeight: 700, padding: '4px 12px', borderRadius: 20, letterSpacing: '1px' }}>
                ✓ {availableCount} Available
              </span>
              {bookedCount > 0 && (
                <span style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: RED, fontSize: 10, fontWeight: 700, padding: '4px 12px', borderRadius: 20, letterSpacing: '1px' }}>
                  ✕ {bookedCount} Booked
                </span>
              )}
            </div>
          )}

          {!datesSelected && (
            <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.75rem', textAlign: 'center', marginTop: 10 }}>
              Select check-in and check-out dates to see real-time availability
            </p>
          )}
        </div>
      </div>

      {/* Filters */}
      <div style={{ padding: '0 24px 32px', display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        <FilterGroup
          options={[
            { key: 'all',   label: 'All Rooms' },
            { key: 'ac',    label: 'AC' },
            { key: 'nonac', label: 'Non-AC' },
          ]}
          value={acFilter}
          onChange={setAcFilter}
        />
        <div style={{ width: 1, background: 'rgba(255,255,255,0.1)', alignSelf: 'stretch', margin: '0 6px' }} />
        <FilterGroup
          options={[
            { key: 'all', label: 'All Floors' },
            { key: '1',   label: 'Ground Floor' },
            { key: '2',   label: '2nd Floor' },
            { key: '3',   label: '3rd Floor' },
          ]}
          value={floorFilter}
          onChange={setFloorFilter}
        />
      </div>

      {/* Count */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 16px' }}>
        <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: 10, letterSpacing: '3px', textTransform: 'uppercase' }}>
          Showing {filtered.length} room{filtered.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Grid */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 96px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'rgba(255,255,255,0.3)' }}>
            <p style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.2rem' }}>Loading rooms…</p>
          </div>
        ) : filtered.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
            {filtered.map(room => <RoomCard key={room.id} room={room} datesSelected={datesSelected} />)}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'rgba(255,255,255,0.3)' }}>
            <p style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.6rem', marginBottom: 8 }}>No rooms found</p>
            <p style={{ fontSize: '0.875rem' }}>Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  )
}

function FilterBtn({ label, active, onClick }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        fontSize: 10, letterSpacing: '2px', textTransform: 'uppercase',
        padding: '8px 18px', borderRadius: 4,
        border: active ? 'none' : `1px solid ${hovered ? 'rgba(201,168,76,0.45)' : 'rgba(255,255,255,0.18)'}`,
        background: active ? GOLD : 'transparent',
        color: active ? NAVY : (hovered ? '#fff' : 'rgba(255,255,255,0.55)'),
        fontWeight: active ? 700 : 500, cursor: 'pointer', transition: 'all .2s',
      }}
    >
      {label}
    </button>
  )
}

function FilterGroup({ options, value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {options.map(o => (
        <FilterBtn key={o.key} label={o.label} active={value === o.key} onClick={() => onChange(o.key)} />
      ))}
    </div>
  )
}
