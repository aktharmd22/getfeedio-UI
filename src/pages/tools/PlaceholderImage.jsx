import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'

const FORMATS = ['png', 'jpg', 'webp', 'gif', 'svg']
const PRESETS = [
  { label: '1:1 Square', w: 400, h: 400 },
  { label: '16:9 Banner', w: 1280, h: 720 },
  { label: '4:3 Standard', w: 800, h: 600 },
  { label: 'OG Image', w: 1200, h: 630 },
  { label: 'Instagram', w: 1080, h: 1080 },
  { label: 'Avatar', w: 200, h: 200 },
]

export default function PlaceholderImage() {
  const [width, setWidth] = useState(400)
  const [height, setHeight] = useState(300)
  const [bg, setBg] = useState('333')
  const [fg, setFg] = useState('fff')
  const [text, setText] = useState('')
  const [format, setFormat] = useState('png')
  const [copied, setCopied] = useState(false)

  function buildUrl() {
    const label = text || `${width}×${height}`
    return `https://placehold.co/${width}x${height}/${bg}/${fg}.${format}?text=${encodeURIComponent(label)}`
  }

  const url = buildUrl()

  const copy = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const inpStyle = {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '7px 10px',
    color: 'var(--text)', fontSize: '13px', outline: 'none',
  }

  return (
    <ToolWrapper slug="placeholder-image">
      <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '16px' }}>
        Generate placeholder images for wireframes and mockups. No API needed — images load directly from placehold.co.
      </div>

      <div style={{ marginBottom: '12px' }}>
        <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '6px' }}>Quick presets</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {PRESETS.map(p => (
            <button
              key={p.label}
              onClick={() => { setWidth(p.w); setHeight(p.h) }}
              style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '4px 10px',
                fontSize: '11px', color: 'var(--text-2)', cursor: 'pointer',
              }}
            >
              {p.label} ({p.w}×{p.h})
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-end', marginBottom: '20px' }}>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '3px' }}>Width</div>
          <input type="number" style={{ ...inpStyle, width: '75px' }} value={width} min="1" max="4096"
            onChange={e => setWidth(Number(e.target.value))} />
        </div>
        <div style={{ color: 'var(--text-3)', paddingBottom: '4px' }}>×</div>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '3px' }}>Height</div>
          <input type="number" style={{ ...inpStyle, width: '75px' }} value={height} min="1" max="4096"
            onChange={e => setHeight(Number(e.target.value))} />
        </div>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '3px' }}>Bg color</div>
          <input style={{ ...inpStyle, width: '70px', fontFamily: 'monospace' }} value={bg} placeholder="333"
            onChange={e => setBg(e.target.value.replace('#', ''))} />
        </div>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '3px' }}>Text color</div>
          <input style={{ ...inpStyle, width: '70px', fontFamily: 'monospace' }} value={fg} placeholder="fff"
            onChange={e => setFg(e.target.value.replace('#', ''))} />
        </div>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '3px' }}>Custom text</div>
          <input style={{ ...inpStyle, width: '130px' }} value={text} placeholder={`${width}×${height}`}
            onChange={e => setText(e.target.value)} />
        </div>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '3px' }}>Format</div>
          <select value={format} onChange={e => setFormat(e.target.value)} style={inpStyle}>
            {FORMATS.map(f => <option key={f} value={f}>{f.toUpperCase()}</option>)}
          </select>
        </div>
      </div>

      <div style={{
        background: 'var(--surface-2)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', overflow: 'hidden', marginBottom: '10px',
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        minHeight: '160px', padding: '16px',
      }}>
        <img
          src={url}
          alt="placeholder"
          style={{ maxWidth: '100%', maxHeight: '360px', display: 'block' }}
          key={url}
        />
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={copy} style={{
          background: 'var(--brand)', color: '#fff', border: 'none',
          borderRadius: 'var(--radius)', padding: '7px 16px',
          fontSize: '13px', fontWeight: 500, cursor: 'pointer',
        }}>
          {copied ? 'Copied!' : 'Copy URL'}
        </button>
        <a href={url} target="_blank" rel="noopener noreferrer" style={{
          background: 'none', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', padding: '7px 14px',
          fontSize: '13px', color: 'var(--text-2)', textDecoration: 'none',
        }}>
          Open full size
        </a>
      </div>
      <div style={{
        marginTop: '10px', padding: '8px 12px', background: 'var(--surface-2)',
        borderRadius: 'var(--radius)', fontSize: '11px', fontFamily: 'monospace',
        color: 'var(--text-3)', wordBreak: 'break-all',
      }}>
        {url}
      </div>
    </ToolWrapper>
  )
}
