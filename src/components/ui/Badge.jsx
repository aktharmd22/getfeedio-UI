import React from 'react'
import { CATEGORIES } from '@/lib/constants'

const VARIANT_STYLES = {
  free: {
    background: 'var(--success-bg)',
    color: 'var(--success)',
  },
  pro: {
    background: 'var(--brand-dim)',
    color: 'var(--brand)',
  },
  guest: {
    background: 'var(--surface-3)',
    color: 'var(--text-2)',
  },
}

export function Badge({ variant, category, children, style = {} }) {
  let bg, color

  if (category && CATEGORIES[category]) {
    const cat = CATEGORIES[category]
    bg = `${cat.color}18`
    color = cat.color
  } else if (variant && VARIANT_STYLES[variant]) {
    bg = VARIANT_STYLES[variant].background
    color = VARIANT_STYLES[variant].color
  } else {
    bg = 'var(--surface-3)'
    color = 'var(--text-2)'
  }

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '2px 8px',
      borderRadius: '4px',
      fontSize: '11px',
      fontWeight: 600,
      fontFamily: 'var(--font-body)',
      letterSpacing: '0.03em',
      textTransform: 'uppercase',
      background: bg,
      color,
      ...style,
    }}>
      {children || (category ? CATEGORIES[category]?.label : variant)}
    </span>
  )
}
