import React, { useState, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

function hexToRgb(hex) {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return { r, g, b }
}

export default function ColorNameFinder() {
  const [hex, setHex] = useState('#3b82f6')
  const [inputHex, setInputHex] = useState('#3b82f6')

  const { data, loading, error, fetch: lookup } = useApi({
    url: () => `https://www.thecolorapi.com/id?hex=${hex.replace('#', '')}`,
    ttl: 86400,
  })

  const go = useCallback((h) => {
    const clean = h.startsWith('#') ? h : `#${h}`
    setHex(clean)
    lookup()
  }, [])

  const handleInput = (val) => {
    setInputHex(val)
    if (/^#?[0-9a-fA-F]{6}$/.test(val)) {
      go(val.startsWith('#') ? val : `#${val}`)
    }
  }

  const rgb = hexToRgb(hex)
  const isLight = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000 > 128

  return (
    <ToolWrapper slug="color-name-finder">
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Pick a color</div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              type="color"
              value={hex}
              onChange={e => { setHex(e.target.value); setInputHex(e.target.value); go(e.target.value) }}
              style={{ width: '48px', height: '40px', border: 'none', padding: 0, borderRadius: 'var(--radius)', cursor: 'pointer' }}
            />
            <input
              style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '8px 12px',
                color: 'var(--text)', fontSize: '14px', width: '110px', outline: 'none',
                fontFamily: 'monospace',
              }}
              value={inputHex}
              onChange={e => handleInput(e.target.value)}
              placeholder="#3b82f6"
            />
          </div>
        </div>
        <button
          onClick={() => go(hex)}
          disabled={loading}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Identify
        </button>
      </div>

      {loading && <ApiLoadingState rows={2} label="Identifying color…" />}
      {error && <ApiErrorState type={error} onRetry={() => go(hex)} />}

      {data && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        }}>
          <div style={{
            height: '120px', background: data.hex?.value || hex,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontSize: '22px', fontWeight: 700, color: isLight ? '#000' : '#fff' }}>
              {data.name?.value}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
            {[
              { label: 'Name', value: data.name?.value },
              { label: 'HEX', value: data.hex?.value },
              { label: 'RGB', value: data.rgb?.value },
              { label: 'HSL', value: data.hsl?.value },
              { label: 'HSV', value: data.hsv?.value },
              { label: 'Closest CSS', value: data.name?.closest_named_hex },
            ].filter(f => f.value).map(f => (
              <div key={f.label} style={{
                padding: '12px 16px', borderRight: '1px solid var(--border)', borderTop: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: '11px', color: 'var(--text-3)', textTransform: 'uppercase', marginBottom: '2px' }}>{f.label}</div>
                <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text)', fontFamily: 'monospace' }}>{f.value}</div>
              </div>
            ))}
          </div>
          {data.name?.exact_match_name === false && (
            <div style={{ padding: '8px 16px', fontSize: '12px', color: 'var(--text-3)', borderTop: '1px solid var(--border)' }}>
              ⚠️ Approximate match — no exact name for this color
            </div>
          )}
        </div>
      )}
    </ToolWrapper>
  )
}
