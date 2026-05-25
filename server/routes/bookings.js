const express = require('express')
const router = express.Router()
const { body, validationResult } = require('express-validator')
const { getDb, save, queryOne } = require('../db/database')

// Strip non-digits, remove leading +91 / 91 / 0, keep last 10 digits
function normalizePhone(phone) {
  const d = String(phone).replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) return d.slice(2)
  if (d.length === 11 && d.startsWith('0')) return d.slice(1)
  return d.slice(-10)
}

const createBookingRules = [
  body('room_id').isInt({ min: 1 }).withMessage('Invalid room ID'),
  body('guest_name').trim().notEmpty().withMessage('Guest name is required'),
  body('guest_email').isEmail().withMessage('Valid email is required'),
  body('guest_phone').trim().notEmpty().withMessage('Phone number is required'),
  body('check_in').isDate().withMessage('Valid check-in date is required'),
  body('check_out').isDate().withMessage('Valid check-out date is required'),
  body('total_amount').isInt({ min: 1 }).withMessage('Invalid amount'),
  body('purpose_of_visit').trim().notEmpty().withMessage('Purpose of visit is required'),
  body('num_adults').optional().isInt({ min: 1, max: 10 }).withMessage('Invalid adult count'),
  body('num_children').optional().isInt({ min: 0, max: 10 }).withMessage('Invalid children count'),
]

// POST /api/bookings — create a new pending booking
router.post('/', createBookingRules, async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg })

  try {
    const {
      room_id, guest_name, guest_email, guest_phone,
      check_in, check_out, total_amount,
      purpose_of_visit, num_adults, num_children, special_requests,
    } = req.body

    const db = await getDb()
    const room = queryOne(db, 'SELECT id, beds FROM rooms WHERE id = ? AND active = 1', [room_id])
    if (!room) return res.status(404).json({ error: 'Room not found' })

    db.run(`
      INSERT INTO bookings
        (room_id, guest_name, guest_email, guest_phone,
         check_in, check_out, total_amount, status,
         purpose_of_visit, num_adults, num_children, special_requests)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?)
    `, [
      room_id, guest_name, guest_email, guest_phone,
      check_in, check_out, total_amount, purpose_of_visit,
      parseInt(num_adults) || 1, parseInt(num_children) || 0, special_requests || '',
    ])

    const row = queryOne(db, 'SELECT last_insert_rowid() AS id')
    save()
    res.status(201).json({ id: row.id, status: 'pending' })
  } catch (err) {
    console.error('Create booking error:', err)
    res.status(500).json({ error: 'Failed to create booking' })
  }
})

// GET /api/bookings/lookup?ref=FR-000002&phone=9876543210
// Must be defined BEFORE /:id so "lookup" isn't treated as an ID parameter.
router.get('/lookup', async (req, res) => {
  try {
    const { ref, phone } = req.query
    if (!ref || !phone) {
      return res.status(400).json({ error: 'Booking reference and phone number are required' })
    }

    const match = String(ref).trim().match(/^FR-(\d+)$/i)
    if (!match) {
      return res.status(400).json({ error: 'Invalid booking reference format. Use FR-XXXXXX (e.g. FR-000002)' })
    }

    const id = parseInt(match[1])
    const db = await getDb()
    const booking = queryOne(db, `
      SELECT
        b.id, b.room_id, b.guest_name, b.guest_email, b.guest_phone,
        b.check_in, b.check_out, b.total_amount, b.status,
        b.purpose_of_visit, b.num_adults, b.num_children,
        b.special_requests, b.rejection_reason, b.created_at,
        r.room_number, r.floor, r.beds, r.ac, r.balcony, r.price_night
      FROM bookings b
      JOIN rooms r ON r.id = b.room_id
      WHERE b.id = ?
    `, [id])

    if (!booking) {
      return res.status(404).json({ error: 'No booking found with this reference and phone number. Please check your details and try again.' })
    }

    // Normalize both stored phone and provided phone before comparing
    if (normalizePhone(booking.guest_phone) !== normalizePhone(phone)) {
      return res.status(404).json({ error: 'No booking found with this reference and phone number. Please check your details and try again.' })
    }

    console.log(`[LOOKUP] Found booking ${id} for ${booking.guest_name}, status: ${booking.status}`)
    res.json(booking)
  } catch (err) {
    console.error('Lookup error:', err)
    res.status(500).json({ error: 'Failed to look up booking' })
  }
})

// GET /api/bookings/:id — fetch one booking with room details
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid booking ID' })

    const db = await getDb()
    const booking = queryOne(db, `
      SELECT
        b.id, b.room_id, b.guest_name, b.guest_email, b.guest_phone,
        b.check_in, b.check_out, b.total_amount, b.status,
        b.purpose_of_visit, b.num_adults, b.num_children,
        b.special_requests, b.rejection_reason, b.created_at,
        r.room_number, r.floor, r.beds, r.ac, r.balcony, r.price_night
      FROM bookings b
      JOIN rooms r ON r.id = b.room_id
      WHERE b.id = ?
    `, [id])

    if (!booking) return res.status(404).json({ error: 'Booking not found' })
    res.json(booking)
  } catch (err) {
    console.error('Fetch booking error:', err)
    res.status(500).json({ error: 'Failed to fetch booking' })
  }
})

module.exports = router
