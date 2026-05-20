const express = require('express')
const router = express.Router()
const { getDb, save } = require('../db/database')

// GET /api/rooms — list all active rooms
router.get('/', async (req, res) => {
  try {
    const db = await getDb()
    const result = db.exec(`
      SELECT id, room_number, floor, beds, ac, balcony, price_night
      FROM rooms
      WHERE active = 1
      ORDER BY room_number
    `)
    if (!result.length) return res.json([])
    const [{ columns, values }] = result
    const rooms = values.map(row =>
      Object.fromEntries(columns.map((col, i) => [col, row[i]]))
    )
    res.json(rooms)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch rooms' })
  }
})

module.exports = router
