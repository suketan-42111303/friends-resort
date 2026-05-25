import { API_BASE } from './ownerApi'

const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js'
let scriptPromise = null

export function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve()
  if (scriptPromise)   return scriptPromise
  scriptPromise = new Promise((resolve, reject) => {
    const s  = document.createElement('script')
    s.src    = SCRIPT_URL
    s.async  = true
    s.onload = resolve
    s.onerror = () => reject(new Error('Failed to load Razorpay checkout script'))
    document.head.appendChild(s)
  })
  return scriptPromise
}

export async function createOrder(bookingId, phone) {
  const res  = await fetch(`${API_BASE}/api/payment/create-order`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ bookingId, phone }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Could not create payment order')
  return data // { orderId, amount, currency, keyId }
}

export async function verifyPayment(fields) {
  const res  = await fetch(`${API_BASE}/api/payment/verify`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(fields),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Payment verification failed')
  return data
}
