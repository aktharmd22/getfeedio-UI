import React from 'react'
import { Zap } from 'lucide-react'

export function UsageMeter({ todayCount, limit, tier }) {
  if (tier === 'pro') {
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '5px',
        padding: '4px 10px', borderRadius: '20px',
        background: 'var(--brand-dim)', color: 'var(--brand)',
        fontSize: '12px', fontWeight: 600, fontFamily: 'var(--font-body)',
      }}>
        <Zap size={12} fill="currentColor" /> Unlimited
      </span>
    )
  }

  const pct = limit > 0 ? Math.min((todayCount / limit) * 100, 100) : 0
  const isWarn = pct >= 80
  const color = isWarn ? 'var(--warning)' : 'var(--text-2)'
  const bg = isWarn ? 'var(--warning-bg)' : 'var(--surface-3)'

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      padding: '4px 10px', borderRadius: '20px',
      background: bg, color,
      fontSize: '12px', fontWeight: 500, fontFamily: 'var(--font-body)',
      whiteSpace: 'nowrap',
    }}>
      {todayCount} / {limit} today
    </span>
  )
}
