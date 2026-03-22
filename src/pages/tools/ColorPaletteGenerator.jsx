import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check, RefreshCw } from 'lucide-react'

function hexToHsl(hex) {
  let r = parseInt(hex.slice(1,3),16)/255
  let g = parseInt(hex.slice(3,5),16)/255
  let b = parseInt(hex.slice(5,7),16)/255
  const max = Math.max(r,g,b), min = Math.min(r,g,b)
  let h, s, l = (max+min)/2
  if (max === min) { h = s = 0 } else {
    const d = max - min
    s = l > 0.5 ? d/(2-max-min) : d/(max+min)
    switch(max) {
      case r: h = (g-b)/d + (g<b?6:0); break
      case g: h = (b-r)/d + 2; break
      case b: h = (r-g)/d + 4; break
    }
    h /= 6
  }
  return [Math.round(h*360), Math.round(s*100), Math.round(l*100)]
}

function hslToHex(h,s,l) {
  s /= 100; l /= 100
  const a = s * Math.min(l, 1-l)
  const f = n => { const k = (n+h/30)%12; return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))) }
  return '#' + [f(0),f(8),f(4)].map(v => v.toString(16).padStart(2,'0')).join('')
}

function generatePalette(base, type) {
  const [h,s,l] = hexToHsl(base)
  switch(type) {
    case 'monochromatic': return [20,35,50,65,80].map(li => hslToHex(h,s,li))
    case 'analogous': return [-30,-15,0,15,30].map(dh => hslToHex((h+dh+360)%360,s,l))
    case 'complementary': return [0,30,180,210,180+30].map(dh => hslToHex((h+dh+360)%360,s,l))
    case 'triadic': return [0,120,240,60,180].map(dh => hslToHex((h+dh+360)%360,s,l))
    case 'tetradic': return [0,90,180,270,45].map(dh => hslToHex((h+dh+360)%360,s,l))
    default: return [base]
  }
}

function randomHex() {
  return '#' + Math.floor(Math.random()*0xffffff).toString(16).padStart(6,'0')
}

export default function ColorPaletteGenerator() {
  const [base, setBase] = useState('#2E7EEF')
  const [type, setType] = useState('monochromatic')
  const [copied, setCopied] = useState(null)

  const palette = generatePalette(base, type)

  const copy = (hex) => {
    navigator.clipboard.writeText(hex)
    setCopied(hex)
    setTimeout(() => setCopied(null), 1500)
  }

  const copyAll = () => {
    navigator.clipboard.writeText(palette.join(', '))
    setCopied('all')
    setTimeout(() => setCopied(null), 1500)
  }

  const TYPES = ['monochromatic','analogous','complementary','triadic','tetradic']

  return (
    <>
      <Helmet>
        <title>Free Color Palette Generator — Generate Color Schemes Online | GetFeedio</title>
        <meta name="description" content="Generate color palettes from any base color. Monochromatic, analogous, complementary, triadic schemes. Free color scheme generator." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 760 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Color Palette Generator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Generate color palettes from any base color in multiple harmony modes.</p>

          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '8px 14px' }}>
              <input type="color" value={base} onChange={e => setBase(e.target.value)} style={{ width: 36, height: 36, border: 'none', background: 'none', cursor: 'pointer', borderRadius: 4 }} />
              <code style={{ fontFamily: 'monospace', fontSize: 15, color: 'var(--text)', fontWeight: 600 }}>{base.toUpperCase()}</code>
            </div>
            <button onClick={() => setBase(randomHex())} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '10px 14px',
              color: 'var(--text-2)', fontSize: 13, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <RefreshCw size={13} /> Random
            </button>
            <button onClick={copyAll} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '10px 14px',
              color: 'var(--text-2)', fontSize: 13, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto',
            }}>
              {copied === 'all' ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy all</>}
            </button>
          </div>

          {/* Type selector */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
            {TYPES.map(t => (
              <button key={t} onClick={() => setType(t)} style={{
                background: type === t ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${type === t ? 'var(--brand)' : 'var(--border)'}`,
                borderRadius: 20, padding: '6px 14px',
                color: type === t ? 'var(--brand)' : 'var(--text-2)',
                fontSize: 13, cursor: 'pointer',
                textTransform: 'capitalize',
              }}>{t}</button>
            ))}
          </div>

          {/* Palette swatches */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
            {palette.map((hex, i) => (
              <div key={i}>
                <div
                  onClick={() => copy(hex)}
                  style={{
                    height: 140, borderRadius: 'var(--radius-lg)', background: hex,
                    cursor: 'pointer', border: '1px solid rgba(0,0,0,0.1)',
                    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
                    padding: '8px', transition: 'transform 150ms',
                    boxSizing: 'border-box',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  {copied === hex && (
                    <span style={{ background: 'rgba(0,0,0,0.5)', color: '#fff', fontSize: 11, padding: '3px 8px', borderRadius: 6 }}>
                      ✓ Copied
                    </span>
                  )}
                </div>
                <div style={{ marginTop: 8, textAlign: 'center' }}>
                  <code style={{ fontSize: 13, color: 'var(--text)', fontFamily: 'monospace' }}>{hex.toUpperCase()}</code>
                  <button onClick={() => copy(hex)} style={{ display: 'block', margin: '4px auto 0', background: 'none', border: 'none', fontSize: 11, color: 'var(--text-3)', cursor: 'pointer' }}>
                    <Copy size={11} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
