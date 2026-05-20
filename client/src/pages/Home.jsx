import { useState } from 'react'
import { Link } from 'react-router-dom'

const HERO_IMG = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=85'
const HERO_FALLBACK = 'linear-gradient(160deg, #0a1628 0%, #0d2550 50%, #0a1628 100%)'

const GOLD = '#c9a84c'
const GOLD_LT = '#e0c472'
const NAVY = '#0a1628'
const NAVY_DEEP = '#060e1a'

export default function Home() {
  const [heroLoaded, setHeroLoaded] = useState(false)

  return (
    <div style={{ background: NAVY }}>

      {/* ── Hero ── */}
      <section style={{ position: 'relative', minHeight: '100svh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>

        {/* Layer 0 — hotel photo */}
        <div style={{ position: 'absolute', inset: 0, background: HERO_FALLBACK }}>
          <img
            src={HERO_IMG}
            alt=""
            aria-hidden="true"
            fetchpriority="high"
            decoding="async"
            onLoad={() => setHeroLoaded(true)}
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%',
              objectFit: 'cover', objectPosition: 'center 60%',
              opacity: heroLoaded ? 1 : 0,
              transition: 'opacity 0.9s ease',
            }}
          />
        </div>

        {/* Layer 1 — dark overlay so text stays readable */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(6,14,26,0.72) 0%, rgba(10,22,40,0.55) 45%, rgba(6,14,26,0.78) 100%)',
        }} />

        {/* Layer 2 — animated aurora orbs (toned down over photo) */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <div className="animate-aurora-1" style={{
            position: 'absolute', top: '20%', left: '22%',
            width: 520, height: 520, borderRadius: '50%',
            background: `radial-gradient(circle, rgba(201,168,76,0.09) 0%, transparent 68%)`,
          }} />
          <div className="animate-aurora-2" style={{
            position: 'absolute', bottom: '18%', right: '18%',
            width: 620, height: 620, borderRadius: '50%',
            background: `radial-gradient(circle, rgba(10,22,40,0.35) 0%, transparent 68%)`,
          }} />
          {/* Subtle dot grid */}
          <div style={{
            position: 'absolute', inset: 0, opacity: 0.018,
            backgroundImage: `radial-gradient(${GOLD} 1px, transparent 1px)`,
            backgroundSize: '32px 32px',
          }} />
        </div>

        {/* Hero content */}
        <div style={{ position: 'relative', zIndex: 10, textAlign: 'center', padding: '0 24px', maxWidth: 820, width: '100%' }}>

          {/* Ornament row */}
          <div className="animate-fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginBottom: 32 }}>
            <div style={{ height: 1, width: 64, background: `linear-gradient(to right, transparent, ${GOLD})` }} />
            <span style={{ color: GOLD, fontSize: 10, letterSpacing: '4px', textTransform: 'uppercase', fontWeight: 500 }}>Est. 2025</span>
            <div style={{ height: 1, width: 64, background: `linear-gradient(to left, transparent, ${GOLD})` }} />
          </div>

          <p className="animate-fade-in-up d-100" style={{ color: GOLD, fontSize: 11, letterSpacing: '5px', textTransform: 'uppercase', marginBottom: 16, fontWeight: 500 }}>
            Welcome to
          </p>

          <h1
            className="animate-fade-in-up d-200"
            style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(3.5rem, 10vw, 7rem)', fontWeight: 700, color: '#fff', lineHeight: 1.05, marginBottom: 24 }}
          >
            Friends'<br />
            <span className="gold-shimmer">Resort</span>
          </h1>

          <div className="animate-fade-in-up d-300 gold-divider" style={{ marginBottom: 24 }} />

          <p
            className="animate-fade-in-up d-400"
            style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', color: 'rgba(255,255,255,0.65)', fontSize: 'clamp(1rem,2.5vw,1.35rem)', marginBottom: 44 }}
          >
            Where Every Stay Becomes a Cherished Memory
          </p>

          <div className="animate-fade-in-up d-500" style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
            <Link
              to="/rooms"
              style={{
                background: GOLD, color: NAVY, fontWeight: 700, fontSize: 11,
                letterSpacing: '2.5px', textTransform: 'uppercase',
                padding: '16px 36px', borderRadius: 4,
                boxShadow: '0 0 0 rgba(201,168,76,0)',
                transition: 'background .25s, box-shadow .25s',
                display: 'inline-block',
              }}
              onMouseOver={e => { e.currentTarget.style.background = GOLD_LT; e.currentTarget.style.boxShadow = '0 0 35px rgba(201,168,76,0.4)'; }}
              onMouseOut={e  => { e.currentTarget.style.background = GOLD;    e.currentTarget.style.boxShadow = '0 0 0 rgba(201,168,76,0)'; }}
            >
              Browse Rooms
            </Link>
            <Link
              to="/rooms"
              style={{
                border: '1px solid rgba(255,255,255,0.35)', color: '#fff', fontWeight: 600, fontSize: 11,
                letterSpacing: '2.5px', textTransform: 'uppercase',
                padding: '16px 36px', borderRadius: 4,
                transition: 'border-color .25s, color .25s',
                display: 'inline-block',
              }}
              onMouseOver={e => { e.currentTarget.style.borderColor = GOLD; e.currentTarget.style.color = GOLD; }}
              onMouseOut={e  => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.35)'; e.currentTarget.style.color = '#fff'; }}
            >
              Check Availability
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: 'absolute', bottom: 36, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 9, letterSpacing: '3px', textTransform: 'uppercase' }}>Scroll</span>
          <div className="animate-scroll-bounce" style={{
            width: 22, height: 36, border: '1px solid rgba(255,255,255,0.2)', borderRadius: 12,
            display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 6,
          }}>
            <div style={{ width: 4, height: 8, background: GOLD, borderRadius: 2 }} />
          </div>
        </div>
      </section>

      {/* ── Stats strip ── */}
      <section style={{ borderTop: '1px solid rgba(201,168,76,0.18)', borderBottom: '1px solid rgba(201,168,76,0.18)', background: NAVY_DEEP, padding: '32px 24px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: 24, textAlign: 'center' }}>
          {[
            { value: '30',    label: 'Rooms' },
            { value: '3',     label: 'Floors' },
            { value: 'AC & Non-AC', label: 'Options' },
            { value: '₹3,000', label: 'Starting / night' },
          ].map(s => (
            <div key={s.label}>
              <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.4rem,3vw,2rem)', fontWeight: 700, color: GOLD }}>{s.value}</p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, letterSpacing: '3px', textTransform: 'uppercase', marginTop: 4 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: '96px 24px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto' }}>

          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ color: GOLD, fontSize: 10, letterSpacing: '4px', textTransform: 'uppercase', marginBottom: 16 }}>Why Choose Us</p>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(2rem,5vw,3rem)', fontWeight: 700, color: '#fff', marginBottom: 20 }}>
              An Exceptional Experience
            </h2>
            <div className="gold-divider" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 28 }}>
            {[
              { icon: '🏨', title: 'Premium Rooms',    desc: '30 thoughtfully designed rooms across 3 floors — AC and non-AC options to suit every preference and budget.' },
              { icon: '✨', title: 'Seamless Booking', desc: 'Book online in minutes. Secure Razorpay payments with instant confirmation sent directly to your email.' },
              { icon: '🌟', title: 'Unmatched Comfort', desc: 'From cozy single rooms to the exclusive balcony suite, every room is crafted for your maximum comfort.' },
            ].map(f => (
              <div key={f.title} className="card-hover" style={{
                background: NAVY_DEEP,
                border: '1px solid rgba(201,168,76,0.1)',
                borderRadius: 12, padding: 40, textAlign: 'center',
              }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', fontWeight: 600, color: '#fff', marginBottom: 12 }}>{f.title}</h3>
                <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', lineHeight: 1.75 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ background: NAVY_DEEP, borderTop: '1px solid rgba(201,168,76,0.1)', padding: '88px 24px' }}>
        <div style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ color: GOLD, fontSize: 10, letterSpacing: '4px', textTransform: 'uppercase', marginBottom: 16 }}>Ready to Book?</p>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.8rem,4vw,2.6rem)', fontWeight: 700, color: '#fff', marginBottom: 20 }}>
            Your Perfect Stay Awaits
          </h2>
          <div className="gold-divider" style={{ marginBottom: 24 }} />
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.875rem', lineHeight: 1.8, marginBottom: 36 }}>
            Browse our 30 beautiful rooms and find the one that's right for you.<br />
            Prices from ₹3,000 per night.
          </p>
          <Link
            to="/rooms"
            style={{
              background: GOLD, color: NAVY, fontWeight: 700, fontSize: 11,
              letterSpacing: '2.5px', textTransform: 'uppercase',
              padding: '16px 44px', borderRadius: 4,
              transition: 'background .25s, box-shadow .25s',
              display: 'inline-block',
            }}
            onMouseOver={e => { e.currentTarget.style.background = GOLD_LT; e.currentTarget.style.boxShadow = '0 0 35px rgba(201,168,76,0.4)'; }}
            onMouseOut={e  => { e.currentTarget.style.background = GOLD;    e.currentTarget.style.boxShadow = 'none'; }}
          >
            View All Rooms
          </Link>
        </div>
      </section>

    </div>
  )
}
