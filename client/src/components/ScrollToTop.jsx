import { useState, useEffect } from 'react'

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      style={{
        position: 'fixed',
        bottom: '2rem',
        right: '2rem',
        zIndex: 50,
        width: '44px',
        height: '44px',
        borderRadius: '50%',
        background: '#c9a84c',
        color: '#0a1628',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 20px rgba(201,168,76,0.35)',
        transition: 'transform .2s, background .2s',
        border: 'none',
        cursor: 'pointer',
      }}
      onMouseOver={e => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.background = '#e0c472'; }}
      onMouseOut={e  => { e.currentTarget.style.transform = 'scale(1)';   e.currentTarget.style.background = '#c9a84c'; }}
    >
      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="15 11 9 5 3 11" />
      </svg>
    </button>
  )
}
