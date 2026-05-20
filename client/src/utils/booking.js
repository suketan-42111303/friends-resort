export const GOLD     = '#c9a84c'
export const GOLD_LT  = '#e0c472'
export const NAVY     = '#0a1628'
export const NAVY_DEEP = '#060e1a'
export const RED      = '#ef4444'

export const FLOOR_NAMES = { 1: 'Ground Floor', 2: 'Second Floor', 3: 'Third Floor' }

export const PURPOSES = ['Bachelor Trip', 'Family', 'Married Couple']

// Max occupancy per bed count
export const OCCUPANCY = {
  1: { adults: 2,  children: 1 },
  2: { adults: 4,  children: 2 },
  3: { adults: 6,  children: 3 },
}

export function bookingRef(id) {
  return `FR-${String(id).padStart(6, '0')}`
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  // Append time to avoid local timezone shifting the date
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

export function nightsCount(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0
  return Math.max(0, (new Date(checkOut) - new Date(checkIn)) / 86400000)
}
