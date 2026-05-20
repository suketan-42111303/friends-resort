export default function Footer() {
  return (
    <footer style={{ background: '#060e1a', borderTop: '1px solid rgba(201,168,76,0.15)' }}
            className="py-10 px-6">
      <div className="max-w-7xl mx-auto text-center">
        <p style={{ fontFamily: "'Playfair Display', serif", color: '#c9a84c', fontSize: '1.15rem', marginBottom: '4px' }}>
          Friends' Resort
        </p>
        <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '16px' }}>
          Luxury &amp; Comfort
        </p>
        <div className="gold-divider mb-5" />
        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.18)', letterSpacing: '0.5px' }}>
          © {new Date().getFullYear()} Friends' Resort. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
