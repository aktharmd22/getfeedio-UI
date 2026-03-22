import React from 'react'

export default function NewBadge({ addedAt }) {
  if (!addedAt) return null
  const daysSince = (Date.now() - new Date(addedAt).getTime()) / 86400000
  if (daysSince > 30) return null

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #22c55e, #16a34a)',
      color: '#fff',
      fontSize: '10px',
      fontWeight: 700,
      letterSpacing: '0.06em',
      padding: '2px 7px',
      borderRadius: '10px',
      textTransform: 'uppercase',
      lineHeight: 1,
      flexShrink: 0,
    }}>
      New
    </span>
  )
}
