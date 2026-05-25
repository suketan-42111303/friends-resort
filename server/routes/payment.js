const express  = require('express')
const crypto   = require('crypto')
const Razorpay = require('razorpay')
const { body, validationResult } = require('express-validator')
const { getDb, save, queryOne } = require('../db/database')

const router = express.Router()

function getRazorpay() {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET ||
      RAZORPAY_KEY_ID.includes('REPLACE') || RAZORPAY_KEY_SECRET.includes('REPLACE')) {
    throw new Error('Razorpay keys not configured in server/.env')
  }
  return new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET })
}

// Strip non-digits, normalise to last 10 digits (matches bookings.js)
function normalizePhone(phone) {
  const d = String(phone).replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) return d.slice(2)
  if (d.length === 11 && d.startsWith('0'))  return d.slice(1)
  return d.slice(-10)
}

const createOrderRules = [
  body('bookingId').isInt({ min: 1 }).withMessage('Invalid booking ID'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
]

// POST /api/payment/create-order
// Body: { bookingId, phone }
router.post('/create-order', createOrderRules, async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg })

  try {
    const { bookingId, phone } = req.body

    const db      = await getDb()
    const booking = queryOne(db,
      'SELECT id, guest_phone, total_amount, status, razorpay_payment_id FROM bookings WHERE id = ?',
      [parseInt(bookingId)]
    )

    if (!booking) return res.status(404).json({ error: 'Booking not found' })

    if (normalizePhone(booking.guest_phone) !== normalizePhone(phone)) {
      return res.status(403).json({ error: 'Phone number does not match booking' })
    }

    if (booking.status !== 'approved') {
      if (booking.status === 'paid')     return res.status(409).json({ error: 'Booking is already paid' })
      if (booking.status === 'rejected') return res.status(409).json({ error: 'Booking has been rejected' })
      return res.status(409).json({ error: 'Booking has not been approved yet' })
    }

    if (booking.razorpay_payment_id) {
      return res.status(409).json({ error: 'Booking is already paid' })
    }

    const rzp   = getRazorpay()
    const order = await rzp.orders.create({
      amount:   booking.total_amount * 100,
      currency: 'INR',
      receipt:  `fr_${booking.id}`,
    })

    // Store the order id so verify can cross-check it
    db.run('UPDATE bookings SET razorpay_order_id = ? WHERE id = ?', [order.id, booking.id])
    save()

    console.log(`[PAYMENT] Order created for booking ${booking.id}: ${order.id}`)
    res.json({
      orderId:  order.id,
      amount:   order.amount,
      currency: order.currency,
      keyId:    process.env.RAZORPAY_KEY_ID,
    })
  } catch (err) {
    console.error('[PAYMENT] create-order error:', err.message)
    res.status(500).json({ error: err.message || 'Failed to create payment order' })
  }
})

// POST /api/payment/verify
// Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId, phone }
router.post('/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId, phone } = req.body || {}

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId || !phone) {
      return res.status(400).json({ error: 'Missing payment verification fields' })
    }

    const db      = await getDb()
    const booking = queryOne(db,
      'SELECT id, status, guest_phone, razorpay_order_id, razorpay_payment_id FROM bookings WHERE id = ?',
      [parseInt(bookingId)]
    )

    if (!booking) return res.status(404).json({ error: 'Booking not found' })

    // Phone ownership check — before any signature work
    if (normalizePhone(booking.guest_phone) !== normalizePhone(phone)) {
      return res.status(403).json({ error: 'Phone number does not match booking' })
    }

    // Idempotency: already paid
    if (booking.razorpay_payment_id || booking.status === 'paid') {
      return res.json({ ok: true, alreadyPaid: true })
    }

    // Booking must still be approved before we accept payment
    if (booking.status !== 'approved') {
      return res.status(409).json({ error: 'Booking is not in an approved state' })
    }

    // Cross-check that the order_id matches what we stored
    if (booking.razorpay_order_id !== razorpay_order_id) {
      return res.status(400).json({ error: 'Order ID mismatch' })
    }

    // HMAC-SHA256 signature verification
    const body      = razorpay_order_id + '|' + razorpay_payment_id
    const expected  = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex')

    const sigBuf = Buffer.from(razorpay_signature, 'hex')
    const expBuf = Buffer.from(expected, 'hex')

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      console.warn(`[PAYMENT] Signature mismatch for booking ${bookingId}`)
      return res.status(400).json({ error: 'Invalid payment signature' })
    }

    db.run(
      "UPDATE bookings SET status = 'paid', razorpay_payment_id = ?, paid_at = datetime('now') WHERE id = ?",
      [razorpay_payment_id, booking.id]
    )
    save()

    console.log(`[PAYMENT] Booking ${bookingId} marked paid. Payment: ${razorpay_payment_id}`)
    res.json({ ok: true })
  } catch (err) {
    console.error('[PAYMENT] verify error:', err.message)
    res.status(500).json({ error: 'Failed to verify payment' })
  }
})

module.exports = router
