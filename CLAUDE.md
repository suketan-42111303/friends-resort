# Friends' Resort — Hotel Booking & Management App

## Project Overview

A full-stack hotel booking and management web application for **Friends' Resort**, a 30-room hotel. Guests can browse rooms, check availability, and book online. The owner has a separate portal to manage bookings and rooms.

---

## Tech Stack

| Layer    | Technology                         |
|----------|------------------------------------|
| Frontend | React, Vite, Tailwind CSS          |
| Backend  | Node.js, Express                   |
| Database | SQLite                             |
| Payments | Razorpay (test mode)               |

---

## User Roles

### Guest
- Browse rooms and check availability by date
- Book a room and pay online via Razorpay

### Owner
- Separate login (not a guest account)
- Accept or reject bookings
- Add or remove rooms
- View all bookings with check-in/check-out details

---

## Room Inventory

### Ground Floor — All AC (10 rooms)

| Room | Beds | Price/night | Notes         |
|------|------|-------------|---------------|
| 1    | 2    | ₹4,500      |               |
| 2    | 3    | ₹5,500      |               |
| 3    | 2    | ₹4,500      |               |
| 4    | 2    | ₹6,000      | Balcony       |
| 5–10 | 2    | ₹4,500 each |               |

### Second Floor — 5 AC + 5 Non-AC (10 rooms)

| Room  | AC     | Beds | Price/night |
|-------|--------|------|-------------|
| 11–13 | AC     | 3    | ₹5,500      |
| 14–15 | AC     | 2    | ₹4,500      |
| 16–18 | Non-AC | 2    | ₹3,500      |
| 19–20 | Non-AC | 3    | ₹4,000      |

### Third Floor — All Non-AC (10 rooms)

| Room  | Beds | Price/night |
|-------|------|-------------|
| 21–26 | 1    | ₹3,000      |
| 27–30 | 2    | ₹3,500      |

---

## Project Structure (planned)

```
friends-resort/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── pages/           # Route-level components
│   │   ├── components/      # Shared UI components
│   │   └── api/             # API client helpers
│   └── vite.config.js
├── server/                  # Node.js + Express backend
│   ├── routes/              # Express route handlers
│   ├── db/                  # SQLite schema and queries
│   └── index.js
└── CLAUDE.md
```

---

## Key Domain Rules

- Availability check must account for check-in date inclusive and check-out date exclusive (standard hotel convention).
- A booking is not confirmed until the owner accepts it; payment is collected at booking time via Razorpay.
- Razorpay is in **test mode** — use Razorpay test keys only; never commit live keys.
- Room 4 is special (balcony); surface this distinction clearly in UI and DB.
- Rooms can be added or removed by the owner at runtime (not hardcoded).

## Payment Flow

1. Guest selects room and dates → sees total price.
2. Guest pays via Razorpay (test mode).
3. Booking is created with status `pending`.
4. Owner accepts → status becomes `confirmed`; owner rejects → status becomes `rejected` and refund is triggered.

---

## Environment Variables

```
# server/.env
PORT=
RAZORPAY_KEY_ID=        # test key
RAZORPAY_KEY_SECRET=    # test key
SESSION_SECRET=
OWNER_PASSWORD=         # hashed; owner login credential

# client/.env
VITE_RAZORPAY_KEY_ID=   # same test key, exposed to browser
VITE_API_BASE_URL=
```

Never commit `.env` files.

---

## Commands

```bash
# Install dependencies
cd client && npm install
cd server && npm install

# Run dev servers
cd client && npm run dev      # Vite on :5173
cd server && node index.js    # Express on :3000
```
