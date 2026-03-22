import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check } from 'lucide-react'

const UNITS = ['px', 'rem', 'em', 'pt', 'vw', 'vh', '%']

function convertAll(value, from, baseFontSize, vpW, vpH) {
  const toPx = { px: v=>v, rem: v=>v*baseFontSize, em: v=>v*baseFontSize, pt: v=>v*1.3333, vw: v=>v*vpW/100, vh: v=>v*vpH/100, '%': v=>v*baseFontSize/100 }
  const fromPx = { px: v=>v, rem: v=>v/baseFontSize, em: v=>v/baseFontSize, pt: v=>v/1.3333, vw: v=>v/vpW*100, vh: v=>v/vpH*100, '%': v=>v/baseFontSize*100 }
  const px = (toPx[from] ?? (v=>v))(value)
  return Object.fromEntries(UNITS.map(u => [u, +((fromPx[u] ?? (v=>v))(px)).toFixed(4)]))
}

export default function CssUnitConverter() {
  const [value, setValue] = useState('16')
  const [from, setFrom] = useState('px')
  const [baseFontSize, setBaseFontSize] = useState(16)
  const [vpW, setVpW] = useState(1440)
  const [vpH, setVpH] = useState(900)
  const [copied, setCopied] = useState(null)

  const results = convertAll(parseFloat(value) || 0, from, baseFontSize, vpW, vpH)

  const copy = (snippet, unit) => {
    navigator.clipboard.writeText(snippet)
    setCopied(unit)
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <>
      <Helmet>
        <title>Free CSS Unit Converter — px to rem, em, vw Online | GetFeedio</title>
        <meta name="description" content="Convert between CSS units: px, rem, em, vw, vh, pt and percentage. Set base font size and viewport. Free CSS unit calculator." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 720 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>CSS Unit Converter</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Convert between px, rem, em, vw, vh, pt, and % instantly. Set your base font size and viewport.</p>

          {/* Main input */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
            <input
              type="number"
              value={value}
              onChange={e => setValue(e.target.value)}
              style={{
                width: 120, background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '10px 14px',
                color: 'var(--text)', fontSize: 18, fontWeight: 600, outline: 'none',
              }}
            />
            <select value={from} onChange={e => setFrom(e.target.value)} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '10px 14px',
              color: 'var(--text)', fontSize: 15, outline: 'none',
            }}>
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>

          {/* Config */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
            {[
              { label: 'Base font size (px)', val: baseFontSize, set: setBaseFontSize, min: 8, max: 32 },
              { label: 'Viewport width (px)', val: vpW, set: setVpW, min: 320, max: 3840 },
              { label: 'Viewport height (px)', val: vpH, set: setVpH, min: 200, max: 2160 },
            ].map(f => (
              <div key={f.label}>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>{f.label}</label>
                <input type="number" value={f.val} onChange={e => f.set(Number(e.target.value))} min={f.min} max={f.max}
                  style={{ width: 110, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '7px 10px', color: 'var(--text)', fontSize: 13, outline: 'none' }}
                />
              </div>
            ))}
          </div>

          {/* Results table */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, color: 'var(--text-3)', fontWeight: 600 }}>Unit</th>
                  <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, color: 'var(--text-3)', fontWeight: 600 }}>Value</th>
                  <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, color: 'var(--text-3)', fontWeight: 600 }}>CSS Snippet</th>
                  <th style={{ padding: '10px 16px', width: 80 }}></th>
                </tr>
              </thead>
              <tbody>
                {UNITS.map((unit, i) => {
                  const val = results[unit]
                  const snippet = `font-size: ${val}${unit};`
                  const isCurrent = unit === from
                  return (
                    <tr key={unit} style={{
                      borderBottom: i < UNITS.length - 1 ? '1px solid var(--border)' : 'none',
                      background: isCurrent ? 'var(--brand-dim)' : 'transparent',
                    }}>
                      <td style={{ padding: '12px 16px', fontWeight: 700, fontFamily: 'monospace', color: isCurrent ? 'var(--brand)' : 'var(--text)', fontSize: 14 }}>{unit}</td>
                      <td style={{ padding: '12px 16px', fontFamily: 'monospace', color: 'var(--text)', fontSize: 15, fontWeight: 600 }}>{val}</td>
                      <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: 13, color: 'var(--text-2)' }}>{snippet}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <button onClick={() => copy(snippet, unit)} style={{
                          background: 'var(--surface-2)', border: '1px solid var(--border)',
                          borderRadius: 8, padding: '5px 10px',
                          fontSize: 11, color: 'var(--text-3)', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: 4,
                        }}>
                          {copied === unit ? <><Check size={11} /> Done</> : <><Copy size={11} /> Copy</>}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
