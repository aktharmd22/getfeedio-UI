import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useToolUsage } from '@/hooks/useToolUsage'
import { UpgradeModal } from '@/components/ui/UpgradeModal'

export default function LineCounter() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('line-counter')
  const [text, setText] = useState('')

  const stats = useMemo(() => {
    if (!text) return { total: 0, blank: 0, nonBlank: 0 }
    const lines = text.split('\n')
    const blank = lines.filter((l) => l.trim() === '').length
    return { total: lines.length, blank, nonBlank: lines.length - blank }
  }, [text])

  const handleChange = async (val) => {
    setText(val)
    if (val) await recordUsage()
  }

  return (
    <ToolWrapper slug="line-counter">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <textarea
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Paste or type your text here…"
          style={{
            width: '100%', height: '280px', resize: 'vertical',
            padding: '14px', borderRadius: 'var(--radius)',
            border: '1px solid var(--border)', background: 'var(--surface-2)',
            color: 'var(--text)', fontSize: '14px', fontFamily: 'var(--font-mono)',
            outline: 'none', lineHeight: 1.6,
          }}
        />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '10px' }}>
          {[
            { label: 'Total Lines', value: stats.total, primary: true },
            { label: 'Non-blank', value: stats.nonBlank },
            { label: 'Blank Lines', value: stats.blank },
          ].map((s) => (
            <div key={s.label} style={{
              background: s.primary ? 'var(--brand-dim)' : 'var(--surface-2)',
              border: `1px solid ${s.primary ? 'rgba(46,126,239,0.3)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-lg)', padding: '16px 20px',
              textAlign: 'center',
            }}>
              <div style={{
                fontSize: '32px', fontWeight: 800,
                fontFamily: 'var(--font-mono)',
                color: s.primary ? 'var(--brand)' : 'var(--text)',
              }}>{s.value.toLocaleString()}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '4px' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Non-blank bar */}
        {stats.total > 0 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-3)', marginBottom: '6px' }}>
              <span>Non-blank lines ({stats.total > 0 ? (stats.nonBlank / stats.total * 100).toFixed(0) : 0}%)</span>
              <span>Blank ({stats.total > 0 ? (stats.blank / stats.total * 100).toFixed(0) : 0}%)</span>
            </div>
            <div style={{ height: '6px', borderRadius: '3px', overflow: 'hidden', display: 'flex', background: 'var(--border)' }}>
              <div style={{
                width: `${stats.total > 0 ? stats.nonBlank / stats.total * 100 : 0}%`,
                background: 'var(--brand)', transition: 'width 300ms ease',
              }} />
              <div style={{ flex: 1, background: 'var(--border-2)' }} />
            </div>
          </div>
        )}
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
