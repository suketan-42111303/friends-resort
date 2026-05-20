const express = require('express')
const router = express.Router()
const { getDb, save, queryOne } = require('../db/database')

// POST /api/bookings — create a new pending booking
router.post('/', async (req, res) => {
  try {
    const {
      room_id, guest_name, guest_email, guest_phone,
      check_in, check_out, total_amount,
      purpose_of_visit, num_adults, num_children, special_requests,
    } = req.body

    if (!room_id || !guest_name || !guest_email || !guest_phone ||
        !check_in || !check_out || !purpose_of_visit || !total_amount) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const db = await getDb()

    // Verify room exists and is active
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
      check_in, check_out, total_amount,
      purpose_of_visit,
      parseInt(num_adults) || 1,
      parseInt(num_children) || 0,
      special_requests || '',
    ])

    const row = queryOne(db, 'SELECT last_insert_rowid() AS id')
    const bookingId = row.id
    save()

    res.status(201).json({ id: bookingId, status: 'pending' })
  } catch (err) {
    console.error('Create booking error:', err)
    res.status(500).json({ error: 'Failed to create booking' })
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
        b.purpose_of_visit, b.num_adults, b.num_children, b.special_requests,
        b.created_at,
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
