import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ownerFetch, clearToken } from '../../utils/ownerApi'
import { bookingRef, formatDate, FLOOR_NAMES } from '../../utils/booking'

const GOLD     = '#c9a84c'
const GOLD_LT  = '#e0c472'
const NAVY     = '#0a1628'
const NAVY_MID = '#0d1f3c'
const NAVY_DEEP = '#060e1a'
const RED      = '#ef4444'
const GREEN    = '#22c55e'

// ── Tiny helpers ──────────────────────────────────────────────────────────────

function Toast({ msg, type }) {
  if (!msg) return null
  const bg = type === 'success' ? 'rgba(34,197,94,0.95)'
           : type === 'reject'  ? 'rgba(239,68,68,0.95)'
           : 'rgba(239,68,68,0.95)' // error
  return (
    <div style={{ position: 'fixed', top: 76, right: 20, zIndex: 200, background: bg, color: '#fff', padding: '10px 20px', borderRadius: 8, fontSize: '0.85rem', fontWeight: 600, boxShadow: '0 4px 20px rgba(0,0,0,0.4)' }}>
      {msg}
    </div>
  )
}

function StatusBadge({ status }) {
  const cfg = {
    pending:  { bg: 'rgba(201,168,76,0.15)',   color: GOLD,  label: 'Pending' },
    approved: { bg: 'rgba(34,197,94,0.15)',     color: GREEN, label: 'Approved' },
    rejected: { bg: 'rgba(239,68,68,0.15)',     color: RED,   label: 'Rejected' },
  }[status] || { bg: 'rgba(255,255,255,0.1)', color: '#fff', label: status }
  return (
    <span style={{ background: cfg.bg, color: cfg.color, fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20, letterSpacing: '1px', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
      {cfg.label}
    </span>
  )
}

function Btn({ children, onClick, variant = 'gold', small, disabled }) {
  const [h, setH] = useState(false)
  const styles = {
    gold:    { bg: h ? GOLD_LT : GOLD,                          fg: NAVY },
    outline: { bg: 'transparent',                                fg: h ? '#fff' : 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.2)' },
    danger:  { bg: h ? 'rgba(239,68,68,0.25)' : 'rgba(239,68,68,0.12)', fg: RED, border: '1px solid rgba(239,68,68,0.3)' },
    success: { bg: h ? 'rgba(34,197,94,0.25)' : 'rgba(34,197,94,0.12)', fg: GREEN, border: '1px solid rgba(34,197,94,0.3)' },
  }[variant]
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseOver={() => setH(true)} onMouseOut={() => setH(false)}
      style={{
        background: disabled ? 'rgba(255,255,255,0.06)' : styles.bg,
        color: disabled ? 'rgba(255,255,255,0.25)' : styles.fg,
        border: styles.border || 'none',
        borderRadius: 5, cursor: disabled ? 'not-allowed' : 'pointer',
        fontSize: small ? 10 : 11, fontWeight: 700,
        letterSpacing: small ? '1px' : '1.5px', textTransform: 'uppercase',
        padding: small ? '5px 12px' : '8px 16px',
        transition: 'all .2s', whiteSpace: 'nowrap',
      }}>
      {children}
    </button>
  )
}

// ── Reject Modal ──────────────────────────────────────────────────────────────

function RejectModal({ booking, onConfirm, onClose }) {
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setBusy(true)
    await onConfirm(reason)
    setBusy(false)
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(6,14,26,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: '#0d1f3c', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 12, padding: '28px 32px', maxWidth: 460, width: '100%' }}>
        <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '1.1rem', fontWeight: 600, marginBottom: 6 }}>
          Reject Booking
        </h3>
        <p style={{ color: GOLD, fontSize: '0.82rem', marginBottom: 20 }}>{bookingRef(booking.id)} — {booking.guest_name}</p>

        <label style={{ display: 'block', color: 'rgba(201,168,76,0.7)', fontSize: 10, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 8 }}>
          Rejection Reason (optional)
        </label>
        <textarea
          rows={3} value={reason} onChange={e => setReason(e.target.value)}
          placeholder="e.g. Dates unavailable, policy violation…"
          style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 6, padding: '10px 12px', color: '#fff', fontSize: '0.85rem', fontFamily: 'Inter, sans-serif', resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
        />

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
          <Btn variant="outline" onClick={onClose}>Cancel</Btn>
          <Btn variant="danger" onClick={confirm} disabled={busy}>
            {busy ? 'Rejecting…' : 'Confirm Rejection'}
          </Btn>
        </div>
      </div>
    </div>
  )
}

// ── Add Room Modal ────────────────────────────────────────────────────────────

function AddRoomModal({ onAdd, onClose }) {
  const [form, setForm] = useState({ room_number: '', floor: '1', beds: '2', ac: true, balcony: false, price_night: '' })
  const [error, setError] = useState('')
  const [busy, setBusy]   = useState(false)

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function submit(e) {
    e.preventDefault()
    if (!form.room_number || !form.price_night) return setError('Room number and price are required')
    setBusy(true); setError('')
    const res = await ownerFetch('/api/owner/rooms', {
      method: 'POST',
      body: JSON.stringify({ ...form, room_number: parseInt(form.room_number), price_night: parseInt(form.price_night) }),
    })
    setBusy(false)
    if (!res) return
    const data = await res.json()
    if (!res.ok) return setError(data.error || 'Failed to add room')
    onAdd({ id: data.id, room_number: parseInt(form.room_number), floor: parseInt(form.floor), beds: parseInt(form.beds), ac: form.ac ? 1 : 0, balcony: form.balcony ? 1 : 0, price_night: parseInt(form.price_night), active: 1, under_maintenance: 0 })
  }

  const fStyle = { width: '100%', padding: '9px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 6, color: '#fff', fontSize: '0.85rem', fontFamily: 'Inter, sans-serif', outline: 'none', boxSizing: 'border-box' }
  const lStyle = { display: 'block', color: 'rgba(201,168,76,0.7)', fontSize: 10, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 6 }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(6,14,26,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: '#0d1f3c', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 12, padding: '28px 32px', maxWidth: 480, width: '100%' }}>
        <h3 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '1.1rem', fontWeight: 600, marginBottom: 24 }}>Add New Room</h3>

        {error && <p style={{ color: RED, fontSize: '0.8rem', marginBottom: 16 }}>⚠ {error}</p>}

        <form onSubmit={submit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div><label style={lStyle}>Room Number *</label><input type="number" value={form.room_number} onChange={e => set('room_number', e.target.value)} style={fStyle} placeholder="e.g. 31" /></div>
            <div><label style={lStyle}>Price / Night (₹) *</label><input type="number" value={form.price_night} onChange={e => set('price_night', e.target.value)} style={fStyle} placeholder="e.g. 4500" /></div>
            <div>
              <label style={lStyle}>Floor</label>
              <select value={form.floor} onChange={e => set('floor', e.target.value)} style={{ ...fStyle, background: '#0d1f3c' }}>
                <option value="1">Ground Floor</option>
                <option value="2">Second Floor</option>
                <option value="3">Third Floor</option>
              </select>
            </div>
            <div>
              <label style={lStyle}>Beds</label>
              <select value={form.beds} onChange={e => set('beds', e.target.value)} style={{ ...fStyle, background: '#0d1f3c' }}>
                <option value="1">1 Bed</option>
                <option value="2">2 Beds</option>
                <option value="3">3 Beds</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 20, marginTop: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.ac} onChange={e => set('ac', e.target.checked)} /> Air Conditioned
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.balcony} onChange={e => set('balcony', e.target.checked)} /> Balcony
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 24 }}>
            <Btn variant="outline" onClick={onClose}>Cancel</Btn>
            <Btn variant="gold" onClick={submit} disabled={busy}>{busy ? 'Adding…' : 'Add Room'}</Btn>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Stats Scoreboard ──────────────────────────────────────────────────────────

function StatCard({ label, value, sub, red }) {
  return (
    <div style={{ background: NAVY_MID, border: `1px solid ${red && value > 0 ? 'rgba(239,68,68,0.4)' : 'rgba(201,168,76,0.12)'}`, borderRadius: 10, padding: '18px 22px', position: 'relative' }}>
      {red && value > 0 && (
        <span style={{ position: 'absolute', top: -8, right: -8, background: RED, color: '#fff', fontSize: 11, fontWeight: 700, width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 10px rgba(239,68,68,0.5)' }}>
          {value > 99 ? '99+' : value}
        </span>
      )}
      <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 9, letterSpacing: '2.5px', textTransform: 'uppercase', marginBottom: 8 }}>{label}</p>
      <p style={{ fontFamily: "'Playfair Display', serif", color: red && value > 0 ? RED : GOLD, fontSize: 'clamp(1.4rem,3vw,2rem)', fontWeight: 700, lineHeight: 1 }}>{value}</p>
      {sub && <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: 10, marginTop: 4 }}>{sub}</p>}
    </div>
  )
}

// ── Bookings Tab ──────────────────────────────────────────────────────────────

function BookingsTab({ bookings, onApprove, onReject }) {
  const [filter, setFilter]       = useState('all')
  const [rejectTarget, setReject] = useState(null)

  const visible = filter === 'all' ? bookings : bookings.filter(b => b.status === filter)

  const thStyle = { color: 'rgba(201,168,76,0.6)', fontSize: 9, letterSpacing: '2px', textTransform: 'uppercase', padding: '10px 14px', whiteSpace: 'nowrap', borderBottom: '1px solid rgba(255,255,255,0.06)', fontWeight: 600, textAlign: 'left' }
  const tdStyle = { padding: '12px 14px', color: 'rgba(255,255,255,0.75)', fontSize: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.04)', verticalAlign: 'middle' }

  return (
    <div>
      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['all', 'pending', 'approved', 'rejected'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              padding: '6px 16px', borderRadius: 4, border: 'none', cursor: 'pointer',
              background: filter === f ? GOLD : 'rgba(255,255,255,0.06)',
              color: filter === f ? NAVY : 'rgba(255,255,255,0.55)',
              fontWeight: filter === f ? 700 : 500,
              fontSize: 10, letterSpacing: '1.5px', textTransform: 'uppercase',
              transition: 'all .15s',
            }}>
            {f === 'all' ? `All (${bookings.length})` : `${f} (${bookings.filter(b => b.status === f).length})`}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(255,255,255,0.2)' }}>
          <p style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.2rem' }}>No {filter !== 'all' ? filter : ''} bookings</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto', borderRadius: 10, border: '1px solid rgba(201,168,76,0.1)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
            <thead style={{ background: 'rgba(6,14,26,0.8)' }}>
              <tr>
                {['Booking ID', 'Guest', 'Room', 'Check-in', 'Check-out', 'Purpose', 'Guests', 'Amount', 'Status', 'Actions'].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map(b => (
                <tr key={b.id} style={{ background: b.status === 'pending' ? 'rgba(201,168,76,0.03)' : 'transparent' }}>
                  <td style={tdStyle}>
                    <span style={{ fontFamily: 'monospace', color: GOLD, fontSize: '0.78rem' }}>{bookingRef(b.id)}</span>
                  </td>
                  <td style={tdStyle}>
                    <p style={{ fontWeight: 600, color: '#fff', marginBottom: 2, whiteSpace: 'nowrap' }}>{b.guest_name}</p>
                    <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem' }}>{b.guest_email}</p>
                  </td>
                  <td style={tdStyle}>
                    <p style={{ whiteSpace: 'nowrap' }}>Room {b.room_number}</p>
                    <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem' }}>{FLOOR_NAMES[b.floor]}</p>
                  </td>
                  <td style={tdStyle}>
                    <p style={{ whiteSpace: 'nowrap' }}>{formatDate(b.check_in)}</p>
                    <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem' }}>12:00 PM</p>
                  </td>
                  <td style={tdStyle}>
                    <p style={{ whiteSpace: 'nowrap' }}>{formatDate(b.check_out)}</p>
                    <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem' }}>11:00 AM</p>
                  </td>
                  <td style={tdStyle}>{b.purpose_of_visit || '—'}</td>
                  <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                    {b.num_adults}A {b.num_children > 0 ? `${b.num_children}C` : ''}
                  </td>
                  <td style={tdStyle}>
                    <span style={{ color: GOLD, fontFamily: "'Playfair Display', serif", fontWeight: 700 }}>
                      ₹{Number(b.total_amount).toLocaleString('en-IN')}
                    </span>
                  </td>
                  <td style={tdStyle}><StatusBadge status={b.status} /></td>
                  <td style={tdStyle}>
                    {b.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Btn small variant="success" onClick={() => onApprove(b.id)}>Approve</Btn>
                        <Btn small variant="danger"  onClick={() => setReject(b)}>Reject</Btn>
                      </div>
                    ) : b.status === 'rejected' && b.rejection_reason ? (
                      <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', fontStyle: 'italic' }} title={b.rejection_reason}>
                        {b.rejection_reason.length > 30 ? b.rejection_reason.slice(0, 30) + '…' : b.rejection_reason}
                      </span>
                    ) : (
                      <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejectTarget && (
        <RejectModal
          booking={rejectTarget}
          onConfirm={async (reason) => { await onReject(rejectTarget.id, reason); setReject(null) }}
          onClose={() => setReject(null)}
        />
      )}
    </div>
  )
}

// ── Rooms Tab ─────────────────────────────────────────────────────────────────

function RoomsTab({ rooms, setRooms, showToast }) {
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingPrice, setEditingPrice] = useState({}) // { [id]: newPrice }

  async function toggleMaintenance(room) {
    const next = !room.under_maintenance
    const res = await ownerFetch(`/api/owner/rooms/${room.id}`, {
      method: 'PATCH', body: JSON.stringify({ under_maintenance: next }),
    })
    if (!res) return
    if (!res.ok) return showToast('Failed to update room', 'error')
    setRooms(rs => rs.map(r => r.id === room.id
      ? { ...r, under_maintenance: next ? 1 : 0, active: next ? 0 : 1 }
      : r))
    showToast(next ? `Room ${room.room_number} marked as Under Maintenance` : `Room ${room.room_number} is now Available`)
  }

  async function savePrice(room) {
    const price = parseInt(editingPrice[room.id])
    if (isNaN(price) || price <= 0) return showToast('Invalid price', 'error')
    const res = await ownerFetch(`/api/owner/rooms/${room.id}`, {
      method: 'PATCH', body: JSON.stringify({ price_night: price }),
    })
    if (!res) return
    if (!res.ok) return showToast('Failed to update price', 'error')
    setRooms(rs => rs.map(r => r.id === room.id ? { ...r, price_night: price } : r))
    setEditingPrice(ep => { const n = { ...ep }; delete n[room.id]; return n })
    showToast(`Room ${room.room_number} price updated`)
  }

  async function removeRoom(room) {
    if (!window.confirm(`Remove Room ${room.room_number} permanently? This cannot be undone.`)) return
    const res = await ownerFetch(`/api/owner/rooms/${room.id}`, { method: 'DELETE' })
    if (!res) return
    if (!res.ok) return showToast('Failed to remove room', 'error')
    setRooms(rs => rs.filter(r => r.id !== room.id))
    showToast(`Room ${room.room_number} removed`)
  }

  function handleAdd(newRoom) {
    setRooms(rs => [...rs, newRoom].sort((a, b) => a.room_number - b.room_number))
    setShowAddModal(false)
    showToast(`Room ${newRoom.room_number} added`)
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem' }}>
          {rooms.length} rooms total · {rooms.filter(r => r.active).length} available · {rooms.filter(r => r.under_maintenance).length} under maintenance
        </p>
        <Btn variant="gold" onClick={() => setShowAddModal(true)}>+ Add Room</Btn>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px,1fr))', gap: 16 }}>
        {rooms.map(room => {
          const maint = !!room.under_maintenance
          const isPriceEditing = editingPrice[room.id] !== undefined

          return (
            <div key={room.id} style={{
              background: NAVY_DEEP,
              border: `1px solid ${maint ? 'rgba(239,68,68,0.25)' : 'rgba(201,168,76,0.12)'}`,
              borderRadius: 10, padding: '18px 20px',
              opacity: maint ? 0.8 : 1,
            }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <p style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: '1.3rem', fontWeight: 700, lineHeight: 1 }}>
                    Room {room.room_number}
                  </p>
                  <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', marginTop: 3 }}>
                    {FLOOR_NAMES[room.floor]}
                  </p>
                </div>
                <span style={{
                  background: maint ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)',
                  color: maint ? RED : GREEN,
                  fontSize: 9, fontWeight: 700, padding: '3px 8px', borderRadius: 12,
                  letterSpacing: '1px', textTransform: 'uppercase',
                }}>
                  {maint ? 'Maintenance' : 'Available'}
                </span>
              </div>

              {/* Details */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                <Tag>{room.beds} {room.beds === 1 ? 'Bed' : 'Beds'}</Tag>
                <Tag gold={!!room.ac}>{room.ac ? 'AC' : 'Non-AC'}</Tag>
                {room.balcony ? <Tag gold>Balcony</Tag> : null}
              </div>

              {/* Price row */}
              <div style={{ marginBottom: 14 }}>
                {isPriceEditing ? (
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input
                      type="number" value={editingPrice[room.id]}
                      onChange={e => setEditingPrice(ep => ({ ...ep, [room.id]: e.target.value }))}
                      onKeyDown={e => { if (e.key === 'Enter') savePrice(room); if (e.key === 'Escape') setEditingPrice(ep => { const n={...ep}; delete n[room.id]; return n }) }}
                      style={{ width: 90, padding: '5px 8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(201,168,76,0.4)', borderRadius: 4, color: '#fff', fontSize: '0.82rem', outline: 'none' }}
                      autoFocus
                    />
                    <Btn small variant="success" onClick={() => savePrice(room)}>Save</Btn>
                    <Btn small variant="outline" onClick={() => setEditingPrice(ep => { const n={...ep}; delete n[room.id]; return n })}>✕</Btn>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontFamily: "'Playfair Display', serif", color: GOLD, fontSize: '1.1rem', fontWeight: 700 }}>
                      ₹{Number(room.price_night).toLocaleString('en-IN')}
                    </span>
                    <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.72rem' }}>/night</span>
                    <button onClick={() => setEditingPrice(ep => ({ ...ep, [room.id]: String(room.price_night) }))}
                      style={{ background: 'none', border: 'none', color: 'rgba(201,168,76,0.5)', cursor: 'pointer', fontSize: '0.75rem', padding: '0 4px' }}
                      title="Edit price">
                      ✎
                    </button>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 6 }}>
                <Btn small variant={maint ? 'success' : 'outline'} onClick={() => toggleMaintenance(room)}>
                  {maint ? '✓ Set Available' : 'Maintenance'}
                </Btn>
                <Btn small variant="danger" onClick={() => removeRoom(room)}>Remove</Btn>
              </div>
            </div>
          )
        })}
      </div>

      {showAddModal && <AddRoomModal onAdd={handleAdd} onClose={() => setShowAddModal(false)} />}
    </div>
  )
}

function Tag({ children, gold }) {
  return (
    <span style={{ background: gold ? 'rgba(201,168,76,0.14)' : 'rgba(255,255,255,0.06)', color: gold ? GOLD : 'rgba(255,255,255,0.55)', fontSize: 10, padding: '2px 8px', borderRadius: 4, letterSpacing: '0.5px' }}>
      {children}
    </span>
  )
}

// ── Main Dashboard ────────────────────────────────────────────────────────────

export default function OwnerDashboard() {
  const navigate       = useNavigate()
  const [tab, setTab]  = useState('bookings')
  const [stats, setStats]       = useState(null)
  const [bookings, setBookings] = useState([])
  const [rooms, setRooms]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [toast, setToast]       = useState({ msg: '', type: 'success' })

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast({ msg: '', type: 'success' }), 3000)
  }

  const fetchStats = useCallback(async () => {
    const res = await ownerFetch('/api/owner/stats')
    if (!res) return
    setStats(await res.json())
  }, [])

  const fetchAll = useCallback(async () => {
    setLoading(true)
    const [bRes, rRes] = await Promise.all([
      ownerFetch('/api/owner/bookings'),
      ownerFetch('/api/owner/rooms'),
    ])
    if (!bRes || !rRes) return
    const [bData, rData] = await Promise.all([bRes.json(), rRes.json()])
    setBookings(bData)
    setRooms(rData)
    await fetchStats()
    setLoading(false)
  }, [fetchStats])

  useEffect(() => {
    fetchAll()
    // Auto-refresh stats every 30 s for pending count badge
    const interval = setInterval(fetchStats, 30000)
    return () => clearInterval(interval)
  }, [])

  async function logout() {
    await ownerFetch('/api/owner/logout', { method: 'POST' })
    clearToken()
    navigate('/owner/login', { replace: true })
  }

  async function refreshData() {
    const [bRes, sRes] = await Promise.all([
      ownerFetch('/api/owner/bookings'),
      ownerFetch('/api/owner/stats'),
    ])
    if (bRes?.ok) setBookings(await bRes.json())
    if (sRes?.ok) setStats(await sRes.json())
  }

  async function approveBooking(id) {
    const res = await ownerFetch(`/api/owner/bookings/${id}/approve`, { method: 'PATCH' })
    if (!res) return
    if (!res.ok) return showToast('Approval failed', 'error')
    showToast(`Booking ${bookingRef(id)} approved ✓`, 'success')
    await refreshData()
  }

  async function rejectBooking(id, reason) {
    const res = await ownerFetch(`/api/owner/bookings/${id}/reject`, {
      method: 'PATCH', body: JSON.stringify({ reason }),
    })
    if (!res) return
    if (!res.ok) return showToast('Rejection failed', 'error')
    showToast(`Booking ${bookingRef(id)} rejected`, 'reject')
    await refreshData()
  }

  const TAB_STYLE = (active) => ({
    padding: '10px 20px', borderRadius: '6px 6px 0 0',
    background: active ? NAVY_MID : 'transparent',
    border: active ? '1px solid rgba(201,168,76,0.15)' : '1px solid transparent',
    borderBottom: active ? `1px solid ${NAVY_MID}` : '1px solid rgba(201,168,76,0.15)',
    color: active ? GOLD : 'rgba(255,255,255,0.45)',
    fontSize: 11, fontWeight: active ? 700 : 500, letterSpacing: '1.5px',
    textTransform: 'uppercase', cursor: 'pointer', transition: 'all .15s',
  })

  return (
    <div style={{ background: NAVY, minHeight: '100vh' }}>

      {/* ── Owner navbar ── */}
      <div style={{ position: 'sticky', top: 0, zIndex: 100, background: NAVY_DEEP, borderBottom: '1px solid rgba(201,168,76,0.18)', padding: '0 24px' }}>
        <div style={{ maxWidth: 1300, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
          <div>
            <span style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontWeight: 700, fontSize: '1.1rem' }}>Friends' Resort</span>
            <span style={{ color: GOLD, fontSize: 9, letterSpacing: '3px', textTransform: 'uppercase', marginLeft: 12 }}>Owner Dashboard</span>
          </div>
          <button onClick={logout}
            style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: RED, fontSize: 10, fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', padding: '6px 16px', borderRadius: 5, cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </div>

      <Toast msg={toast.msg} type={toast.type} />

      <div style={{ maxWidth: 1300, margin: '0 auto', padding: '28px 24px' }}>

        {/* ── Stats scoreboard ── */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(255,255,255,0.3)' }}>Loading dashboard…</div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 14, marginBottom: 32 }}>
              <StatCard label="Total Rooms"           value={stats?.totalRooms ?? 30} />
              <StatCard label="Available Today"       value={stats?.availableToday ?? '—'} />
              <StatCard label="Booked Today"          value={stats?.bookedToday ?? 0} />
              <StatCard label="Pending Approvals"     value={stats?.pendingCount ?? 0} red />
              <StatCard label="Revenue This Month"    value={`₹${Number(stats?.revenueThisMonth ?? 0).toLocaleString('en-IN')}`} sub="approved bookings" />
              <StatCard label="Bookings This Month"   value={stats?.bookingsThisMonth ?? 0} />
            </div>

            {/* ── Tab bar ── */}
            <div style={{ display: 'flex', gap: 2, borderBottom: '1px solid rgba(201,168,76,0.15)', marginBottom: 0 }}>
              <button style={TAB_STYLE(tab === 'bookings')} onClick={() => setTab('bookings')}>
                Bookings {stats?.pendingCount > 0 && <span style={{ background: RED, color: '#fff', borderRadius: '50%', fontSize: 10, padding: '1px 6px', marginLeft: 6, fontWeight: 700 }}>{stats.pendingCount}</span>}
              </button>
              <button style={TAB_STYLE(tab === 'rooms')} onClick={() => setTab('rooms')}>
                Rooms Management
              </button>
            </div>

            {/* ── Tab content ── */}
            <div style={{ background: NAVY_MID, border: '1px solid rgba(201,168,76,0.15)', borderTop: 'none', borderRadius: '0 6px 6px 6px', padding: 24 }}>
              {tab === 'bookings' && (
                <BookingsTab bookings={bookings} onApprove={approveBooking} onReject={rejectBooking} />
              )}
              {tab === 'rooms' && (
                <RoomsTab rooms={rooms} setRooms={setRooms} showToast={showToast} />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
