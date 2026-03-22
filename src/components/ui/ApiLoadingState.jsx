import React from 'react'

export default function ApiLoadingState({ rows = 3, label = 'Loading…' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '4px' }}>{label}</div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} style={{
          height: '20px', borderRadius: 'var(--radius)',
          background: 'var(--surface-2)',
          animation: 'pulse 1.5s ease-in-out infinite',
          animationDelay: `${i * 0.1}s`,
          opacity: 1 - i * 0.15,
        }} />
      ))}
    </div>
  )
}
