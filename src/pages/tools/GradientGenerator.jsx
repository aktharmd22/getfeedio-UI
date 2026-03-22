import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check, RefreshCw } from 'lucide-react'

const PRESETS = [
  { name: 'Ocean', colors: ['#2E7EEF','#06b6d4'], type: 'linear', angle: 135 },
  { name: 'Sunset', colors: ['#f59e0b','#ef4444'], type: 'linear', angle: 135 },
  { name: 'Forest', colors: ['#22c55e','#16a34a'], type: 'linear', angle: 135 },
  { name: 'Purple', colors: ['#a855f7','#6366f1'], type: 'linear', angle: 135 },
  { name: 'Candy', colors: ['#ec4899','#f97316'], type: 'linear', angle: 135 },
  { name: 'Night', colors: ['#0a0a0f','#1e1e3a'], type: 'linear', angle: 135 },
]

function randomHex() {
  return '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0')
}

export default function GradientGenerator() {
  const [color1, setColor1] = useState('#2E7EEF')
  const [color2, setColor2] = useState('#a855f7')
  const [type, setType] = useState('linear')
  const [angle, setAngle] = useState(135)
  const [copied, setCopied] = useState(false)

  const css = type === 'linear'
    ? `linear-gradient(${angle}deg, ${color1}, ${color2})`
    : `radial-gradient(circle, ${color1}, ${color2})`

  const cssProperty = `background: ${css};`

  const copy = () => {
    navigator.clipboard.writeText(cssProperty)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const randomize = () => {
    setColor1(randomHex())
    setColor2(randomHex())
    setAngle(Math.floor(Math.random() * 360))
  }

  return (
    <>
      <Helmet>
        <title>Free CSS Gradient Generator — Create Linear & Radial Gradients | GetFeedio</title>
        <meta name="description" content="Generate CSS gradients visually. Create linear and radial gradient backgrounds with custom colors and angles. Copy CSS code instantly. Free online gradient generator." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 760 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>CSS Gradient Generator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Create beautiful CSS linear and radial gradients. Copy the CSS code instantly.</p>

          {/* Preview */}
          <div style={{
            height: 200, borderRadius: 'var(--radius-lg)', marginBottom: 24,
            background: css, border: '1px solid var(--border)',
            transition: 'background 200ms',
          }} />

          {/* Controls */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginBottom: 20 }}>
            {[
              { label: 'Color 1', val: color1, set: setColor1 },
              { label: 'Color 2', val: color2, set: setColor2 },
            ].map(c => (
              <div key={c.label}>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{c.label}</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '8px 12px' }}>
                  <input type="color" value={c.val} onChange={e => c.set(e.target.value)} style={{ width: 32, height: 32, border: 'none', background: 'none', cursor: 'pointer', borderRadius: 4 }} />
                  <input type="text" value={c.val} onChange={e => c.set(e.target.value)}
                    style={{ flex: 1, background: 'none', border: 'none', color: 'var(--text)', fontSize: 14, fontFamily: 'monospace', outline: 'none' }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Type</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {['linear', 'radial'].map(t => (
                  <button key={t} onClick={() => setType(t)} style={{
                    background: type === t ? 'var(--brand-dim)' : 'var(--surface-2)',
                    border: `1px solid ${type === t ? 'var(--brand)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)', padding: '8px 16px',
                    color: type === t ? 'var(--brand)' : 'var(--text-2)',
                    fontSize: 13, cursor: 'pointer', textTransform: 'capitalize',
                  }}>{t}</button>
                ))}
              </div>
            </div>
            {type === 'linear' && (
              <div style={{ flex: 1, minWidth: 150 }}>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Angle: {angle}°</label>
                <input type="range" min="0" max="360" value={angle} onChange={e => setAngle(Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--brand)' }} />
              </div>
            )}
          </div>

          {/* Presets */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
            {PRESETS.map(p => (
              <button key={p.name} onClick={() => { setColor1(p.colors[0]); setColor2(p.colors[1]); setType(p.type); setAngle(p.angle) }}
                style={{
                  width: 60, height: 36, borderRadius: 8, border: '1px solid var(--border)',
                  background: `linear-gradient(135deg, ${p.colors[0]}, ${p.colors[1]})`,
                  cursor: 'pointer', title: p.name,
                }}
                title={p.name}
              />
            ))}
            <button onClick={randomize} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 8, padding: '0 14px', height: 36,
              fontSize: 12, color: 'var(--text-3)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              <RefreshCw size={12} /> Random
            </button>
          </div>

          {/* CSS output */}
          <div style={{ background: '#0d0d14', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <code style={{ fontFamily: 'monospace', fontSize: 13, color: '#a5b4fc', wordBreak: 'break-all' }}>
              {cssProperty}
            </code>
            <button onClick={copy} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 8, padding: '8px 14px', fontSize: 12,
              color: 'var(--text-2)', cursor: 'pointer', flexShrink: 0,
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy CSS</>}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
