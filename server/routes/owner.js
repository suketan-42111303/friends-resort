const express = require('express')
const router = express.Router()
const { body, validationResult } = require('express-validator')
const { getDb, save, queryOne, queryAll } = require('../db/database')
const { generateToken, ownerAuth } = require('../middleware/ownerAuth')

const OWNER_USERNAME = 'admin'
const OWNER_PASSWORD = 'friends@resort123'

// ── Auth ──────────────────────────────────────────────────────────────────────

const loginRules = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
]

router.post('/login', loginRules, async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg })

  const { username, password } = req.body
  if (username === OWNER_USERNAME && password === OWNER_PASSWORD) {
    try {
      const token = generateToken()
      const db    = await getDb()
      db.run('INSERT INTO owner_sessions (token, created_at) VALUES (?, ?)', [token, Date.now()])
      save()
      return res.json({ token })
    } catch (err) {
      console.error('[LOGIN] Error:', err)
      return res.status(500).json({ error: 'Login failed' })
    }
  }
  res.status(401).json({ error: 'Invalid username or password' })
})

router.post('/logout', ownerAuth, async (req, res) => {
  try {
    const token = req.headers['x-owner-token']
    const db    = await getDb()
    db.run('DELETE FROM owner_sessions WHERE token = ?', [token])
    save()
    res.json({ ok: true })
  } catch (err) {
    console.error('[LOGOUT] Error:', err)
    res.status(500).json({ error: 'Logout failed' })
  }
})

// ── Stats ─────────────────────────────────────────────────────────────────────

router.get('/stats', ownerAuth, async (req, res) => {
  try {
    const db = await getDb()
    const today    = new Date().toISOString().split('T')[0]
    const yearMonth = today.substring(0, 7)

    const totalRooms       = Number(queryOne(db, 'SELECT COUNT(*) AS n FROM rooms')?.n ?? 0)
    const pendingCount     = Number(queryOne(db, "SELECT COUNT(*) AS n FROM bookings WHERE status = 'pending'")?.n ?? 0)
    const bookedToday      = Number(queryOne(db,
      "SELECT COUNT(DISTINCT room_id) AS n FROM bookings WHERE status IN ('approved','paid') AND check_in <= ? AND check_out > ?",
      [today, today])?.n ?? 0)
    const availableToday   = totalRooms - bookedToday
    const revenueThisMonth = Number(queryOne(db,
      "SELECT COALESCE(SUM(total_amount),0) AS n FROM bookings WHERE status IN ('approved','paid') AND substr(check_in,1,7) = ?",
      [yearMonth])?.n ?? 0)
    const bookingsThisMonth = Number(queryOne(db,
      "SELECT COUNT(*) AS n FROM bookings WHERE substr(created_at,1,7) = ?",
      [yearMonth])?.n ?? 0)

    res.json({ totalRooms, pendingCount, bookedToday, availableToday, revenueThisMonth, bookingsThisMonth })
  } catch (err) {
    console.error('Stats error:', err)
    res.status(500).json({ error: 'Failed to fetch stats' })
  }
})

// ── Bookings ──────────────────────────────────────────────────────────────────

router.get('/bookings', ownerAuth, async (req, res) => {
  try {
    const db = await getDb()
    const bookings = queryAll(db, `
      SELECT b.id, b.room_id, b.guest_name, b.guest_email, b.guest_phone,
             b.check_in, b.check_out, b.total_amount, b.status,
             b.purpose_of_visit, b.num_adults, b.num_children,
             b.special_requests, b.rejection_reason, b.created_at,
             r.room_number, r.floor, r.beds, r.ac, r.balcony, r.price_night
      FROM bookings b
      JOIN rooms r ON r.id = b.room_id
      ORDER BY b.id DESC
    `)
    res.json(bookings)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings' })
  }
})

router.patch('/bookings/:id/approve', ownerAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' })
    const db = await getDb()
    console.log(`[APPROVE] Setting booking ${id} → approved`)
    db.run("UPDATE bookings SET status = 'approved' WHERE id = ?", [id])
    save()
    console.log(`[APPROVE] Booking ${id} saved to disk ✓`)
    res.json({ ok: true, message: 'Booking approved successfully' })
  } catch (err) {
    console.error(`[APPROVE] Error for booking ${req.params.id}:`, err)
    res.status(500).json({ error: 'Failed to approve booking' })
  }
})

router.patch('/bookings/:id/reject', ownerAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' })
    const { reason = '' } = req.body || {}
    const db = await getDb()
    console.log(`[REJECT] Setting booking ${id} → rejected, reason: "${reason}"`)
    db.run("UPDATE bookings SET status = 'rejected', rejection_reason = ? WHERE id = ?", [reason, id])
    save()
    console.log(`[REJECT] Booking ${id} saved to disk ✓`)
    res.json({ ok: true, message: 'Booking rejected successfully' })
  } catch (err) {
    console.error(`[REJECT] Error for booking ${req.params.id}:`, err)
    res.status(500).json({ error: 'Failed to reject booking' })
  }
})

// ── Rooms ─────────────────────────────────────────────────────────────────────

router.get('/rooms', ownerAuth, async (req, res) => {
  try {
    const db = await getDb()
    const rooms = queryAll(db, `
      SELECT id, room_number, floor, beds, ac, balcony, price_night, active, under_maintenance
      FROM rooms
      ORDER BY room_number
    `)
    res.json(rooms)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch rooms' })
  }
})

router.patch('/rooms/:id', ownerAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' })
    const { price_night, under_maintenance } = req.body || {}
    const db = await getDb()

    if (price_night !== undefined) {
      const price = parseInt(price_night)
      if (isNaN(price) || price < 0) return res.status(400).json({ error: 'Invalid price' })
      db.run('UPDATE rooms SET price_night = ? WHERE id = ?', [price, id])
    }
    if (under_maintenance !== undefined) {
      const maint = under_maintenance ? 1 : 0
      // Under maintenance → not active for guests; restoring → active again
      db.run('UPDATE rooms SET under_maintenance = ?, active = ? WHERE id = ?', [maint, maint ? 0 : 1, id])
    }

    save()
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to update room' })
  }
})

router.post('/rooms', ownerAuth, async (req, res) => {
  try {
    const { room_number, floor, beds, ac, balcony, price_night } = req.body || {}
    if (!room_number || !floor || !beds || !price_night) {
      return res.status(400).json({ error: 'room_number, floor, beds and price_night are required' })
    }
    const db = await getDb()
    db.run(
      'INSERT INTO rooms (room_number, floor, beds, ac, balcony, price_night, active, under_maintenance) VALUES (?,?,?,?,?,?,1,0)',
      [parseInt(room_number), parseInt(floor), parseInt(beds), ac ? 1 : 0, balcony ? 1 : 0, parseInt(price_night)]
    )
    const row = queryOne(db, 'SELECT last_insert_rowid() AS id')
    save()
    res.status(201).json({ id: Number(row.id) })
  } catch (err) {
    if (String(err).includes('UNIQUE')) return res.status(400).json({ error: 'Room number already exists' })
    res.status(500).json({ error: 'Failed to add room' })
  }
})

router.delete('/rooms/:id', ownerAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' })
    const db = await getDb()
    db.run('DELETE FROM rooms WHERE id = ?', [id])
    save()
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove room' })
  }
})

module.exports = router
