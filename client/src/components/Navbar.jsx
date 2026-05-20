import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [location])

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? '#0a1628' : 'transparent',
        borderBottom: scrolled ? '1px solid rgba(201,168,76,0.18)' : '1px solid transparent',
        boxShadow: scrolled ? '0 4px 30px rgba(0,0,0,0.4)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex flex-col leading-none">
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', fontWeight: 700, color: '#fff', letterSpacing: '0.02em' }}>
            Friends' Resort
          </span>
          <span style={{ color: '#c9a84c', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', marginTop: '2px' }}>
            Luxury &amp; Comfort
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          <NavLink to="/"           active={location.pathname === '/'}>Home</NavLink>
          <NavLink to="/rooms"      active={location.pathname === '/rooms'}>Rooms</NavLink>
          <NavLink to="/my-booking" active={location.pathname === '/my-booking'}>My Booking</NavLink>
        </div>

        {/* Book Now button */}
        <div className="hidden md:block">
          <Link
            to="/rooms"
            style={{
              background: '#c9a84c',
              color: '#0a1628',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: '2px',
              textTransform: 'uppercase',
              padding: '10px 22px',
              borderRadius: '4px',
              transition: 'background .2s',
              display: 'inline-block',
            }}
            onMouseOver={e => (e.currentTarget.style.background = '#e0c472')}
            onMouseOut={e  => (e.currentTarget.style.background = '#c9a84c')}
          >
            Book Now
          </Link>
        </div>

        {/* Hamburger */}
        <button
          onClick={() => setMenuOpen(o => !o)}
          className="md:hidden flex flex-col gap-1.5 p-2"
          aria-label="Toggle menu"
        >
          {[0, 1, 2].map(i => (
            <span key={i} className="block w-5 h-0.5 bg-white rounded-full" />
          ))}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="animate-slide-down md:hidden px-6 py-4 flex flex-col gap-3 border-t"
             style={{ background: '#0a1628', borderColor: 'rgba(201,168,76,0.18)' }}>
          <Link to="/"           className="text-white/80 hover:text-white py-2 text-sm tracking-wider uppercase">Home</Link>
          <Link to="/rooms"      className="text-white/80 hover:text-white py-2 text-sm tracking-wider uppercase">Rooms</Link>
          <Link to="/my-booking" className="text-white/80 hover:text-white py-2 text-sm tracking-wider uppercase">My Booking</Link>
          <Link to="/rooms" className="text-center font-bold text-sm tracking-wider uppercase py-2.5 rounded mt-1"
                style={{ background: '#c9a84c', color: '#0a1628' }}>
            Book Now
          </Link>
        </div>
      )}
    </nav>
  )
}

function NavLink({ to, children, active }) {
  return (
    <Link
      to={to}
      style={{
        color: active ? '#c9a84c' : 'rgba(255,255,255,0.65)',
        fontSize: '11px',
        letterSpacing: '2.5px',
        textTransform: 'uppercase',
        fontWeight: 500,
        transition: 'color .2s',
      }}
      onMouseOver={e => { if (!active) e.currentTarget.style.color = '#fff' }}
      onMouseOut={e  => { if (!active) e.currentTarget.style.color = 'rgba(255,255,255,0.65)' }}
    >
      {children}
    </Link>
  )
}
