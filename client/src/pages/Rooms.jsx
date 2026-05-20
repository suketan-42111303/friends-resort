import { useState } from 'react'
import { rooms } from '../data/rooms'

const GOLD   = '#c9a84c'
const GOLD_LT = '#e0c472'
const NAVY   = '#0a1628'
const NAVY_DEEP = '#060e1a'

const FLOOR_NAMES = { 1: 'Ground Floor', 2: 'Second Floor', 3: 'Third Floor' }

const CARD_GRADIENTS = {
  1: 'linear-gradient(145deg, #0a1628 0%, #1a3a6e 55%, #0d2550 100%)',
  2: 'linear-gradient(145deg, #0d1f3c 0%, #1a3060 55%, #162b50 100%)',
  3: 'linear-gradient(145deg, #060e1a 0%, #0d1f3c 55%, #0a1a30 100%)',
}

function BedIcon() {
  return (
    <svg viewBox="0 0 48 36" fill="none" stroke="currentColor" strokeWidth="1.5" width="52" height="40">
      <rect x="2" y="14" width="44" height="20" rx="2" strokeLinecap="round" />
      <rect x="2" y="14" width="44" height="6" rx="1" />
      <path d="M8 14V8a2 2 0 012-2h28a2 2 0 012 2v6" strokeLinecap="round" />
      <line x1="2"  y1="28" x2="2"  y2="34" strokeLinecap="round" />
      <line x1="46" y1="28" x2="46" y2="34" strokeLinecap="round" />
      <path d="M10 14V10h10v4M28 14V10h10v4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function RoomCard({ room }) {
  const [hovered, setHovered] = useState(false)

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: NAVY_DEEP,
        border: `1px solid ${hovered ? 'rgba(201,168,76,0.35)' : 'rgba(201,168,76,0.1)'}`,
        borderRadius: 12,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transform: hovered ? 'translateY(-8px)' : 'translateY(0)',
        boxShadow: hovered ? '0 24px 60px rgba(201,168,76,0.14), 0 8px 24px rgba(0,0,0,0.45)' : '0 2px 12px rgba(0,0,0,0.3)',
        transition: 'transform .3s ease, box-shadow .3s ease, border-color .3s ease',
      }}
    >
      {/* Card image area */}
      <div style={{ position: 'relative', height: 180, background: CARD_GRADIENTS[room.floor], flexShrink: 0 }}>
        {/* Grid overlay */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.07,
          backgroundImage: `linear-gradient(rgba(201,168,76,.6) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(201,168,76,.6) 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
        }} />
        {/* Glow on hover */}
        <div style={{
          position: 'absolute', inset: 0,
          background: `radial-gradient(ellipse at center, rgba(201,168,76,${hovered ? 0.08 : 0}) 0%, transparent 65%)`,
          transition: 'background .3s',
        }} />
        {/* Bed icon */}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.18)' }}>
          <BedIcon />
        </div>

        {/* AC badge */}
        <div style={{ position: 'absolute', top: 12, left: 12 }}>
          {room.ac ? (
            <span style={{ background: GOLD, color: NAVY, fontSize: 9, fontWeight: 700, padding: '3px 8px', borderRadius: 3, letterSpacing: '2px', textTransform: 'uppercase' }}>
              AC
            </span>
          ) : (
            <span style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', fontSize: 9, fontWeight: 600, padding: '3px 8px', borderRadius: 3, letterSpacing: '2px', textTransform: 'uppercase', border: '1px solid rgba(255,255,255,0.2)' }}>
              Non-AC
            </span>
          )}
        </div>

        {/* Room number badge */}
        <div style={{ position: 'absolute', top: 12, right: 12 }}>
          <span style={{ background: 'rgba(10,22,40,0.8)', color: GOLD, fontSize: 9, fontWeight: 600, padding: '3px 8px', borderRadius: 3, letterSpacing: '2px', border: `1px solid rgba(201,168,76,0.35)` }}>
            #{room.number}
          </span>
        </div>

        {/* Balcony badge */}
        {room.balcony && (
          <div style={{ position: 'absolute', bottom: 12, right: 12 }}>
            <span style={{ background: 'rgba(201,168,76,0.18)', color: GOLD, fontSize: 9, padding: '3px 9px', borderRadius: 3, border: `1px solid rgba(201,168,76,0.4)`, letterSpacing: '1.5px' }}>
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
          Room {room.number}
          {room.balcony && <span style={{ color: GOLD, fontSize: '0.7rem', marginLeft: 8, fontStyle: 'italic', fontWeight: 400 }}>Featured</span>}
        </h3>

        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', marginBottom: 18, lineHeight: 1.5 }}>
          {room.beds} {room.beds === 1 ? 'Bed' : 'Beds'} &nbsp;·&nbsp; {room.ac ? 'Air Conditioned' : 'Non-AC'}
          {room.balcony ? ' · Balcony Suite' : ''}
        </p>

        <div style={{ marginTop: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 9, letterSpacing: '2px', textTransform: 'uppercase', display: 'block' }}>From</span>
              <span style={{ fontFamily: "'Playfair Display', serif", color: GOLD, fontSize: '1.7rem', fontWeight: 700, lineHeight: 1 }}>
                ₹{room.price.toLocaleString('en-IN')}
              </span>
              <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 9, letterSpacing: '1px', display: 'block' }}>per night</span>
            </div>
          </div>

          <button
            style={{
              width: '100%',
              background: hovered ? GOLD_LT : GOLD,
              color: NAVY,
              fontWeight: 700,
              fontSize: 11,
              letterSpacing: '2.5px',
              textTransform: 'uppercase',
              padding: '12px 0',
              borderRadius: 4,
              border: 'none',
              cursor: 'pointer',
              boxShadow: hovered ? '0 4px 20px rgba(201,168,76,0.35)' : 'none',
              transition: 'background .2s, box-shadow .2s',
            }}
          >
            Book Now
          </button>
        </div>
      </div>
    </article>
  )
}

export default function Rooms() {
  const [acFilter, setAcFilter]     = useState('all')
  const [floorFilter, setFloorFilter] = useState('all')

  const filtered = rooms.filter(r => {
    const acOk    = acFilter === 'all' || (acFilter === 'ac' && r.ac) || (acFilter === 'nonac' && !r.ac)
    const floorOk = floorFilter === 'all' || r.floor === Number(floorFilter)
    return acOk && floorOk
  })

  return (
    <div style={{ background: NAVY, minHeight: '100vh' }}>

      {/* Page header */}
      <div style={{
        position: 'relative', paddingTop: 132, paddingBottom: 64, textAlign: 'center', overflow: 'hidden',
      }}>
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
        {filtered.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
            {filtered.map(room => <RoomCard key={room.id} room={room} />)}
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
        fontSize: 10,
        letterSpacing: '2px',
        textTransform: 'uppercase',
        padding: '8px 18px',
        borderRadius: 4,
        border: active ? 'none' : `1px solid ${hovered ? 'rgba(201,168,76,0.45)' : 'rgba(255,255,255,0.18)'}`,
        background: active ? GOLD : 'transparent',
        color: active ? NAVY : (hovered ? '#fff' : 'rgba(255,255,255,0.55)'),
        fontWeight: active ? 700 : 500,
        cursor: 'pointer',
        transition: 'all .2s',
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
