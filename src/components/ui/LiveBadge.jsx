import React from 'react'

export default function LiveBadge({ label = 'Live data' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)',
      borderRadius: '20px', padding: '3px 10px', fontSize: '11px',
      fontWeight: 500, color: '#22c55e',
    }}>
      <span style={{
        width: '6px', height: '6px', borderRadius: '50%',
        background: '#22c55e', animation: 'pulse 2s ease-in-out infinite', flexShrink: 0,
      }} />
      {label}
    </span>
  )
}
