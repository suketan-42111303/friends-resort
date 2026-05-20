const initSqlJs = require('sql.js')
const fs = require('fs')
const path = require('path')

const DB_PATH = path.join(__dirname, 'resort.db')

let db = null

async function getDb() {
  if (db) return db
  const SQL = await initSqlJs()
  if (fs.existsSync(DB_PATH)) {
    db = new SQL.Database(fs.readFileSync(DB_PATH))
  } else {
    db = new SQL.Database()
    runMigrations(db)
    save()
  }
  return db
}

function save() {
  if (!db) return
  fs.writeFileSync(DB_PATH, Buffer.from(db.export()))
}

function runMigrations(db) {
  db.run(`
    CREATE TABLE IF NOT EXISTS rooms (
      id          INTEGER PRIMARY KEY,
      room_number INTEGER UNIQUE NOT NULL,
      floor       INTEGER NOT NULL,
      beds        INTEGER NOT NULL,
      ac          INTEGER NOT NULL DEFAULT 1,
      balcony     INTEGER NOT NULL DEFAULT 0,
      price_night INTEGER NOT NULL,
      active      INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      room_id       INTEGER NOT NULL,
      guest_name    TEXT    NOT NULL,
      guest_email   TEXT    NOT NULL,
      guest_phone   TEXT    NOT NULL,
      check_in      TEXT    NOT NULL,
      check_out     TEXT    NOT NULL,
      total_amount  INTEGER NOT NULL,
      status        TEXT    NOT NULL DEFAULT 'pending',
      razorpay_order_id   TEXT,
      razorpay_payment_id TEXT,
      created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (room_id) REFERENCES rooms(id)
    );
  `)

  // Seed rooms from the CLAUDE.md inventory
  const rooms = [
    // Ground floor — all AC
    { number: 1,  floor: 1, beds: 2, ac: 1, balcony: 0, price: 4500 },
    { number: 2,  floor: 1, beds: 3, ac: 1, balcony: 0, price: 5500 },
    { number: 3,  floor: 1, beds: 2, ac: 1, balcony: 0, price: 4500 },
    { number: 4,  floor: 1, beds: 2, ac: 1, balcony: 1, price: 6000 },
    { number: 5,  floor: 1, beds: 2, ac: 1, balcony: 0, price: 4500 },
    { number: 6,  floor: 1, beds: 2, ac: 1, balcony: 0, price: 4500 },
    { number: 7,  floor: 1, beds: 2, ac: 1, balcony: 0, price: 4500 },
    { number: 8,  floor: 1, beds: 2, ac: 1, balcony: 0, price: 4500 },
    { number: 9,  floor: 1, beds: 2, ac: 1, balcony: 0, price: 4500 },
    { number: 10, floor: 1, beds: 2, ac: 1, balcony: 0, price: 4500 },
    // Second floor — 5 AC + 5 Non-AC
    { number: 11, floor: 2, beds: 3, ac: 1, balcony: 0, price: 5500 },
    { number: 12, floor: 2, beds: 3, ac: 1, balcony: 0, price: 5500 },
    { number: 13, floor: 2, beds: 3, ac: 1, balcony: 0, price: 5500 },
    { number: 14, floor: 2, beds: 2, ac: 1, balcony: 0, price: 4500 },
    { number: 15, floor: 2, beds: 2, ac: 1, balcony: 0, price: 4500 },
    { number: 16, floor: 2, beds: 2, ac: 0, balcony: 0, price: 3500 },
    { number: 17, floor: 2, beds: 2, ac: 0, balcony: 0, price: 3500 },
    { number: 18, floor: 2, beds: 2, ac: 0, balcony: 0, price: 3500 },
    { number: 19, floor: 2, beds: 3, ac: 0, balcony: 0, price: 4000 },
    { number: 20, floor: 2, beds: 3, ac: 0, balcony: 0, price: 4000 },
    // Third floor — all Non-AC
    { number: 21, floor: 3, beds: 1, ac: 0, balcony: 0, price: 3000 },
    { number: 22, floor: 3, beds: 1, ac: 0, balcony: 0, price: 3000 },
    { number: 23, floor: 3, beds: 1, ac: 0, balcony: 0, price: 3000 },
    { number: 24, floor: 3, beds: 1, ac: 0, balcony: 0, price: 3000 },
    { number: 25, floor: 3, beds: 1, ac: 0, balcony: 0, price: 3000 },
    { number: 26, floor: 3, beds: 1, ac: 0, balcony: 0, price: 3000 },
    { number: 27, floor: 3, beds: 2, ac: 0, balcony: 0, price: 3500 },
    { number: 28, floor: 3, beds: 2, ac: 0, balcony: 0, price: 3500 },
    { number: 29, floor: 3, beds: 2, ac: 0, balcony: 0, price: 3500 },
    { number: 30, floor: 3, beds: 2, ac: 0, balcony: 0, price: 3500 },
  ]

  const stmt = db.prepare(`
    INSERT OR IGNORE INTO rooms (room_number, floor, beds, ac, balcony, price_night)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  for (const r of rooms) {
    stmt.run([r.number, r.floor, r.beds, r.ac, r.balcony, r.price])
  }
  stmt.free()
}

module.exports = { getDb, save }
