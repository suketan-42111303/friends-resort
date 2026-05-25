require('dotenv').config()
const express     = require('express')
const cors        = require('cors')
const helmet      = require('helmet')
const compression = require('compression')
const rateLimit   = require('express-rate-limit')
const { getDb }   = require('./db/database')
const { pruneExpiredSessions } = require('./middleware/ownerAuth')

const app  = express()
const PORT = process.env.PORT || 5000

// ── Security headers (first) ───────────────────────────────────────────────────
app.use(helmet())

// ── CORS — exact origin only ───────────────────────────────────────────────────
const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
app.use(cors({ origin: allowedOrigin, credentials: true }))

// ── Compression ────────────────────────────────────────────────────────────────
app.use(compression())

// ── Body parser ────────────────────────────────────────────────────────────────
app.use(express.json())

// ── Request timeout — 15 seconds ──────────────────────────────────────────────
app.use((req, res, next) => {
  const t = setTimeout(() => {
    if (!res.headersSent) res.status(503).json({ error: 'Request timed out' })
  }, 15000)
  res.on('finish', () => clearTimeout(t))
  res.on('close',  () => clearTimeout(t))
  next()
})

// ── Rate limiting — global: 100 req / 15 min ──────────────────────────────────
app.use(rateLimit({
  windowMs:       15 * 60 * 1000,
  max:            100,
  standardHeaders: true,
  legacyHeaders:  false,
}))

// ── Rate limiting — payment routes: 10 req / 15 min ───────────────────────────
app.use('/api/payment', rateLimit({
  windowMs:       15 * 60 * 1000,
  max:            10,
  standardHeaders: true,
  legacyHeaders:  false,
}))

// ── Routes ─────────────────────────────────────────────────────────────────────
app.use('/api/health',   require('./routes/health'))
app.use('/api/rooms',    require('./routes/rooms'))
app.use('/api/bookings', require('./routes/bookings'))
app.use('/api/payment',  require('./routes/payment'))
app.use('/api/owner',    require('./routes/owner'))

// ── Global error handler (last middleware) ─────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message)
  console.error(err.stack)
  if (res.headersSent) return next(err)
  res.status(500).json({ error: 'Something went wrong' })
})

// ── Startup ────────────────────────────────────────────────────────────────────
getDb().then(async () => {
  await pruneExpiredSessions()
  app.listen(PORT, () => {
    console.log(`Friends' Resort API running on http://localhost:${PORT}`)
  })
}).catch((err) => {
  console.error('Failed to initialise database:', err)
  process.exit(1)
})

// ── Uncaught error safety nets ─────────────────────────────────────────────────
process.on('uncaughtException',  err => { console.error('Uncaught:', err);   process.exit(1) })
process.on('unhandledRejection', err => { console.error('Unhandled:', err);  process.exit(1) })
