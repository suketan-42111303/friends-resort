const crypto = require('crypto')
const { getDb, save, queryOne } = require('../db/database')

function generateToken() {
  return crypto.randomBytes(32).toString('hex')
}

async function ownerAuth(req, res, next) {
  const token = req.headers['x-owner-token']
  if (!token) return res.status(401).json({ error: 'Unauthorized' })
  try {
    const db  = await getDb()
    const row = queryOne(db, 'SELECT token FROM owner_sessions WHERE token = ?', [token])
    if (!row) return res.status(401).json({ error: 'Unauthorized' })
    next()
  } catch (err) {
    console.error('[AUTH] ownerAuth error:', err)
    res.status(500).json({ error: 'Authentication error' })
  }
}

async function pruneExpiredSessions() {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000
  const db = await getDb()
  db.run('DELETE FROM owner_sessions WHERE created_at < ?', [cutoff])
  save()
}

module.exports = { generateToken, ownerAuth, pruneExpiredSessions }
