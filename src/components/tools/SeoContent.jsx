import React from 'react'

export default function SeoContent({ content }) {
  if (!content) return null
  return (
    <section style={{
      marginTop: '32px', padding: '20px',
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
    }}>
      <p style={{ fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.8, margin: 0 }}>
        {content}
      </p>
    </section>
  )
}
