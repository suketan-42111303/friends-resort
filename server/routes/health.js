const express = require('express')
const router = express.Router()

router.get('/', (_req, res) => {
  res.json({ status: 'ok', service: "Friends' Resort API" })
})

module.exports = router
