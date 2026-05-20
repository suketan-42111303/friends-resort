const express = require('express')
const router = express.Router()
const { getDb, queryAll, queryOne } = require('../db/database')

// GET /api/rooms?check_in=YYYY-MM-DD&check_out=YYYY-MM-DD
// Returns all active rooms; when dates provided, includes availability flag.
router.get('/', async (req, res) => {
  try {
    const { check_in, check_out } = req.query
    const datesValid = check_in && check_out && check_in < check_out
    const db = await getDb()

    let rooms
    if (datesValid) {
      // Overlap: existing booking conflicts if check_in < requested check_out AND check_out > requested check_in
      rooms = queryAll(db, `
        SELECT r.id, r.room_number, r.floor, r.beds, r.ac, r.balcony, r.price_night,
          CASE WHEN COUNT(b.id) > 0 THEN 0 ELSE 1 END AS available
        FROM rooms r
        LEFT JOIN bookings b ON b.room_id = r.id
          AND b.status = 'approved'
          AND b.check_in < ?
          AND b.check_out > ?
        WHERE r.active = 1
        GROUP BY r.id
        ORDER BY r.room_number
      `, [check_out, check_in])
    } else {
      rooms = queryAll(db, `
        SELECT id, room_number, floor, beds, ac, balcony, price_night, 1 AS available
        FROM rooms
        WHERE active = 1
        ORDER BY room_number
      `)
    }

    res.json(rooms)
  } catch (err) {
    console.error('Fetch rooms error:', err)
    res.status(500).json({ error: 'Failed to fetch rooms' })
  }
})

// GET /api/rooms/:id — single room
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid room ID' })
    const db = await getDb()
    const room = queryOne(db,
      'SELECT id, room_number, floor, beds, ac, balcony, price_night FROM rooms WHERE id = ? AND active = 1',
      [id]
    )
    if (!room) return res.status(404).json({ error: 'Room not found' })
    res.json(room)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch room' })
  }
})

module.exports = router
