const crypto = require('crypto')

// In-memory token store — tokens survive until server restart or explicit logout
const activeTokens = new Set()

function generateToken() {
  return crypto.randomBytes(32).toString('hex')
}

function ownerAuth(req, res, next) {
  const token = req.headers['x-owner-token']
  if (!token || !activeTokens.has(token)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  next()
}

module.exports = { activeTokens, generateToken, ownerAuth }
