import React from 'react'

export default function HowToUse({ steps }) {
  if (!steps?.length) return null
  return (
    <section style={{ marginTop: '32px', marginBottom: '32px' }}>
      <h2 style={{
        fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 600,
        color: 'var(--text)', marginBottom: '12px',
      }}>
        How to use
      </h2>
      <ol style={{ paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {steps.map((step, i) => (
          <li key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <span style={{
              background: 'var(--brand-dim)', color: 'var(--brand)',
              borderRadius: '6px', width: '24px', height: '24px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '12px', fontWeight: 600, flexShrink: 0, marginTop: '1px',
            }}>{i + 1}</span>
            <span style={{ fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.6 }}>{step}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
