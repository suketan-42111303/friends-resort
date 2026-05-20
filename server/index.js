require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { getDb } = require('./db/database')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

app.use('/api/health',   require('./routes/health'))
app.use('/api/rooms',    require('./routes/rooms'))
app.use('/api/bookings', require('./routes/bookings'))
app.use('/api/owner',    require('./routes/owner'))

// Warm up the database on startup
getDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Friends' Resort API running on http://localhost:${PORT}`)
  })
}).catch((err) => {
  console.error('Failed to initialise database:', err)
  process.exit(1)
})
