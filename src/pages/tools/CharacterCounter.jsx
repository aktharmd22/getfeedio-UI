import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useToolUsage } from '@/hooks/useToolUsage'
import { UpgradeModal } from '@/components/ui/UpgradeModal'

const LIMITS = [
  { label: 'Twitter / X', limit: 280, color: '#1d9bf0' },
  { label: 'SMS (single)', limit: 160, color: '#22c55e' },
  { label: 'Meta description', limit: 160, color: '#f59e0b' },
  { label: 'OG description', limit: 200, color: '#a855f7' },
]

export default function CharacterCounter() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('character-counter')
  const [text, setText] = useState('')

  const stats = useMemo(() => ({
    withSpaces: text.length,
    withoutSpaces: text.replace(/ /g, '').length,
    words: text.trim() ? text.trim().split(/\s+/).length : 0,
    lines: text ? text.split('\n').length : 0,
  }), [text])

  const handleChange = async (val) => {
    setText(val)
    if (val) await recordUsage()
  }

  return (
    <ToolWrapper slug="character-counter">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ position: 'relative' }}>
          <textarea
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Start typing or paste text here…"
            style={{
              width: '100%', height: '200px', resize: 'vertical',
              padding: '14px', paddingBottom: '32px',
              borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'var(--surface-2)',
              color: 'var(--text)', fontSize: '15px', fontFamily: 'inherit',
              outline: 'none', lineHeight: 1.7,
            }}
          />
          <div style={{
            position: 'absolute', bottom: '10px', right: '12px',
            fontSize: '12px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)',
          }}>
            {stats.withSpaces} chars
          </div>
        </div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '10px' }}>
          {[
            { label: 'Characters', value: stats.withSpaces, primary: true },
            { label: 'No spaces', value: stats.withoutSpaces },
            { label: 'Words', value: stats.words },
            { label: 'Lines', value: stats.lines },
          ].map((s) => (
            <div key={s.label} style={{
              background: s.primary ? 'var(--brand-dim)' : 'var(--surface-2)',
              border: `1px solid ${s.primary ? 'rgba(46,126,239,0.3)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-lg)', padding: '14px 16px', textAlign: 'center',
            }}>
              <div style={{
                fontSize: '26px', fontWeight: 800, fontFamily: 'var(--font-mono)',
                color: s.primary ? 'var(--brand)' : 'var(--text)',
              }}>{s.value.toLocaleString()}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '3px' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Platform limits */}
        <div>
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '10px' }}>
            Platform limits
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {LIMITS.map((p) => {
              const pct = Math.min((stats.withSpaces / p.limit) * 100, 100)
              const over = stats.withSpaces > p.limit
              return (
                <div key={p.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text-2)' }}>{p.label}</span>
                    <span style={{
                      fontFamily: 'var(--font-mono)', fontWeight: 600,
                      color: over ? '#ef4444' : pct > 85 ? '#f59e0b' : p.color,
                    }}>
                      {stats.withSpaces} / {p.limit}
                      {over && <span style={{ marginLeft: '4px' }}>⚠ +{stats.withSpaces - p.limit}</span>}
                    </span>
                  </div>
                  <div style={{ height: '5px', borderRadius: '3px', overflow: 'hidden', background: 'var(--border)' }}>
                    <div style={{
                      width: `${pct}%`, height: '100%',
                      background: over ? '#ef4444' : pct > 85 ? '#f59e0b' : p.color,
                      transition: 'width 200ms ease',
                    }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
