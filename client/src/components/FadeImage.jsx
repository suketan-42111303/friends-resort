import { useState } from 'react'

/**
 * Loads an image and fades it in on load.
 * Shows `fallback` (a CSS background string) while loading or on error.
 */
export default function FadeImage({ src, alt = '', fallback, style = {}, imgStyle = {} }) {
  const [status, setStatus] = useState('loading') // 'loading' | 'loaded' | 'error'

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', ...style }}>
      {/* Fallback shown while loading and completely replaced on error */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0,
          background: fallback,
          opacity: status === 'loaded' ? 0 : 1,
          transition: 'opacity 0.55s ease',
          zIndex: 1,
        }}
      />

      {status !== 'error' && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            opacity: status === 'loaded' ? 1 : 0,
            transition: 'opacity 0.55s ease',
            zIndex: 0,
            ...imgStyle,
          }}
        />
      )}
    </div>
  )
}
