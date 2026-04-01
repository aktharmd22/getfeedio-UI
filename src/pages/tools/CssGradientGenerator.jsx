import React, { useState, useRef, useCallback, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Copy, Check, Download, Plus, X } from 'lucide-react'

// ─── Presets ────────────────────────────────────────────────────────────────
const PRESETS = [
  { name: 'Ocean',        type: 'linear', angle: 135, stops: [{ color: '#0ea5e9', pos: 0 }, { color: '#6366f1', pos: 100 }] },
  { name: 'Sunset',       type: 'linear', angle: 135, stops: [{ color: '#f97316', pos: 0 }, { color: '#ec4899', pos: 50 }, { color: '#8b5cf6', pos: 100 }] },
  { name: 'Forest',       type: 'linear', angle: 160, stops: [{ color: '#16a34a', pos: 0 }, { color: '#065f46', pos: 100 }] },
  { name: 'Aurora',       type: 'linear', angle: 90,  stops: [{ color: '#06b6d4', pos: 0 }, { color: '#a855f7', pos: 50 }, { color: '#ec4899', pos: 100 }] },
  { name: 'Fire',         type: 'linear', angle: 180, stops: [{ color: '#fef08a', pos: 0 }, { color: '#f97316', pos: 50 }, { color: '#dc2626', pos: 100 }] },
  { name: 'Midnight',     type: 'linear', angle: 135, stops: [{ color: '#1e1b4b', pos: 0 }, { color: '#312e81', pos: 50 }, { color: '#4f46e5', pos: 100 }] },
  { name: 'Rose Gold',    type: 'linear', angle: 135, stops: [{ color: '#fda4af', pos: 0 }, { color: '#f43f5e', pos: 100 }] },
  { name: 'Steel',        type: 'linear', angle: 45,  stops: [{ color: '#94a3b8', pos: 0 }, { color: '#1e293b', pos: 100 }] },
  { name: 'Mint',         type: 'linear', angle: 120, stops: [{ color: '#d1fae5', pos: 0 }, { color: '#10b981', pos: 100 }] },
  { name: 'Candy',        type: 'linear', angle: 90,  stops: [{ color: '#f9a8d4', pos: 0 }, { color: '#c084fc', pos: 50 }, { color: '#60a5fa', pos: 100 }] },
  { name: 'Copper',       type: 'linear', angle: 145, stops: [{ color: '#f59e0b', pos: 0 }, { color: '#b45309', pos: 100 }] },
  { name: 'Nordic',       type: 'linear', angle: 200, stops: [{ color: '#bfdbfe', pos: 0 }, { color: '#3b82f6', pos: 100 }] },
  { name: 'Radial Blue',  type: 'radial', angle: 90,  stops: [{ color: '#93c5fd', pos: 0 }, { color: '#1d4ed8', pos: 100 }] },
  { name: 'Radial Fire',  type: 'radial', angle: 90,  stops: [{ color: '#fbbf24', pos: 0 }, { color: '#b91c1c', pos: 100 }] },
  { name: 'Radial Aurora',type: 'radial', angle: 90,  stops: [{ color: '#a78bfa', pos: 0 }, { color: '#1e1b4b', pos: 100 }] },
  { name: 'Conic Rainbow',type: 'conic',  angle: 0,   stops: [{ color: '#ef4444', pos: 0 }, { color: '#f97316', pos: 20 }, { color: '#eab308', pos: 40 }, { color: '#22c55e', pos: 60 }, { color: '#3b82f6', pos: 80 }, { color: '#a855f7', pos: 100 }] },
  { name: 'Conic Gold',   type: 'conic',  angle: 45,  stops: [{ color: '#fef08a', pos: 0 }, { color: '#ca8a04', pos: 50 }, { color: '#fef08a', pos: 100 }] },
  { name: 'Watermelon',   type: 'linear', angle: 135, stops: [{ color: '#86efac', pos: 0 }, { color: '#f87171', pos: 100 }] },
  { name: 'Galaxy',       type: 'linear', angle: 225, stops: [{ color: '#0f172a', pos: 0 }, { color: '#4f46e5', pos: 40 }, { color: '#7c3aed', pos: 70 }, { color: '#0f172a', pos: 100 }] },
  { name: 'Sand',         type: 'linear', angle: 135, stops: [{ color: '#fde68a', pos: 0 }, { color: '#d97706', pos: 100 }] },
]

// ─── CSS builder ────────────────────────────────────────────────────────────
function buildGradientCSS(type, angle, stops) {
  const stopStr = stops
    .slice()
    .sort((a, b) => a.pos - b.pos)
    .map((s) => `${s.color} ${s.pos}%`)
    .join(', ')

  if (type === 'linear') return `linear-gradient(${angle}deg, ${stopStr})`
  if (type === 'radial') return `radial-gradient(circle, ${stopStr})`
  if (type === 'conic') return `conic-gradient(from ${angle}deg, ${stopStr})`
  return ''
}

function buildTailwindClass(type, angle, stops) {
  if (type !== 'linear') return '/* Tailwind does not support radial/conic natively */'
  const dir = angleToBg(angle)
  const fromColor = stops[0]?.color || '#000'
  const toColor = stops[stops.length - 1]?.color || '#fff'
  const viaColor = stops.length > 2 ? ` via-[${stops[Math.floor(stops.length / 2)]?.color}]` : ''
  return `${dir} from-[${fromColor}]${viaColor} to-[${toColor}]`
}

function angleToBg(angle) {
  const a = ((angle % 360) + 360) % 360
  if (a < 23) return 'bg-gradient-to-b'
  if (a < 68) return 'bg-gradient-to-bl'
  if (a < 113) return 'bg-gradient-to-l'
  if (a < 158) return 'bg-gradient-to-tl'
  if (a < 203) return 'bg-gradient-to-t'
  if (a < 248) return 'bg-gradient-to-tr'
  if (a < 293) return 'bg-gradient-to-r'
  if (a < 338) return 'bg-gradient-to-br'
  return 'bg-gradient-to-b'
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function CssGradientGenerator() {
  const [type, setType] = useState('linear')
  const [angle, setAngle] = useState(135)
  const [stops, setStops] = useState([
    { id: 1, color: '#6366f1', pos: 0 },
    { id: 2, color: '#ec4899', pos: 100 },
  ])
  const [copiedCSS, setCopiedCSS] = useState(false)
  const [copiedTW, setCopiedTW] = useState(false)
  const previewRef = useRef(null)
  const nextId = useRef(3)

  const gradientValue = buildGradientCSS(type, angle, stops)
  const cssOutput = `background: ${gradientValue};`
  const tailwindOutput = buildTailwindClass(type, angle, stops)

  // Update preview
  useEffect(() => {
    if (previewRef.current) {
      previewRef.current.style.background = gradientValue
    }
  }, [gradientValue])

  const addStop = useCallback(() => {
    setStops((prev) => {
      const sorted = [...prev].sort((a, b) => a.pos - b.pos)
      const mid = sorted.length > 1
        ? Math.round((sorted[0].pos + sorted[sorted.length - 1].pos) / 2)
        : 50
      return [...prev, { id: nextId.current++, color: '#a855f7', pos: mid }]
    })
  }, [])

  const removeStop = useCallback((id) => {
    setStops((prev) => prev.length > 2 ? prev.filter((s) => s.id !== id) : prev)
  }, [])

  const updateStop = useCallback((id, field, value) => {
    setStops((prev) => prev.map((s) => s.id === id ? { ...s, [field]: value } : s))
  }, [])

  const loadPreset = useCallback((preset) => {
    setType(preset.type)
    setAngle(preset.angle)
    setStops(preset.stops.map((s, i) => ({ ...s, id: nextId.current++ })))
  }, [])

  const copyCSS = useCallback(() => {
    navigator.clipboard.writeText(cssOutput).then(() => {
      setCopiedCSS(true)
      setTimeout(() => setCopiedCSS(false), 2000)
    })
  }, [cssOutput])

  const copyTailwind = useCallback(() => {
    navigator.clipboard.writeText(tailwindOutput).then(() => {
      setCopiedTW(true)
      setTimeout(() => setCopiedTW(false), 2000)
    })
  }, [tailwindOutput])

  const exportPNG = useCallback(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 600
    const ctx = canvas.getContext('2d')

    const sorted = [...stops].sort((a, b) => a.pos - b.pos)

    if (type === 'linear') {
      const rad = (angle * Math.PI) / 180
      const x1 = canvas.width / 2 - Math.cos(rad) * canvas.width
      const y1 = canvas.height / 2 - Math.sin(rad) * canvas.height
      const x2 = canvas.width / 2 + Math.cos(rad) * canvas.width
      const y2 = canvas.height / 2 + Math.sin(rad) * canvas.height
      const grad = ctx.createLinearGradient(x1, y1, x2, y2)
      sorted.forEach((s) => grad.addColorStop(s.pos / 100, s.color))
      ctx.fillStyle = grad
    } else if (type === 'radial') {
      const cx = canvas.width / 2, cy = canvas.height / 2
      const r = Math.max(cx, cy)
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
      sorted.forEach((s) => grad.addColorStop(s.pos / 100, s.color))
      ctx.fillStyle = grad
    } else {
      // Conic — approximate with segments
      const cx = canvas.width / 2, cy = canvas.height / 2
      const total = 360
      const segments = 360
      for (let i = 0; i < segments; i++) {
        const t = i / segments
        const idx = sorted.findIndex((s, j) => s.pos / 100 >= t && (j === 0 || sorted[j - 1].pos / 100 < t))
        const color = idx >= 0 ? sorted[idx].color : sorted[sorted.length - 1].color
        const startRad = ((i / segments) * 360 + angle) * (Math.PI / 180)
        const endRad = (((i + 1) / segments) * 360 + angle) * (Math.PI / 180)
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.arc(cx, cy, Math.max(cx, cy) + 10, startRad, endRad)
        ctx.closePath()
        ctx.fillStyle = color
        ctx.fill()
      }
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'gradient.png'
        a.click()
        URL.revokeObjectURL(url)
      })
      return
    }

    ctx.fillRect(0, 0, canvas.width, canvas.height)
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'gradient.png'
      a.click()
      URL.revokeObjectURL(url)
    })
  }, [type, angle, stops])

  const label = (text) => (
    <label style={{
      fontSize: '13px', fontWeight: 500, color: 'var(--text-2)',
      display: 'block', marginBottom: '8px',
    }}>
      {text}
    </label>
  )

  const TYPES = ['linear', 'radial', 'conic']

  return (
    <ToolWrapper slug="css-gradient-generator" name="CSS Gradient Generator" description="Create beautiful CSS gradients with live preview. Copy as CSS or Tailwind class.">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '760px' }}>

        {/* Preview */}
        <div
          ref={previewRef}
          style={{
            width: '100%', height: '200px',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            background: gradientValue,
            transition: 'background 200ms ease',
            boxShadow: '0 4px 24px rgba(0,0,0,0.15)',
          }}
        />

        {/* Type + Angle row */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {/* Type */}
          <div>
            {label('Type')}
            <div style={{ display: 'flex', gap: '6px' }}>
              {TYPES.map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  style={{
                    padding: '7px 16px', borderRadius: 'var(--radius)',
                    border: `1px solid ${type === t ? 'var(--brand)' : 'var(--border)'}`,
                    background: type === t ? 'var(--brand-dim)' : 'transparent',
                    color: type === t ? 'var(--brand)' : 'var(--text-2)',
                    fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                    transition: 'all 150ms ease', textTransform: 'capitalize',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Angle (only for linear & conic) */}
          {(type === 'linear' || type === 'conic') && (
            <div style={{ flex: 1, minWidth: '180px' }}>
              {label(`Angle — ${angle}°`)}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={angle}
                  onChange={(e) => setAngle(Number(e.target.value))}
                  style={{ flex: 1, accentColor: 'var(--brand)', cursor: 'pointer' }}
                />
                <input
                  type="number"
                  value={angle}
                  min={0}
                  max={360}
                  onChange={(e) => setAngle(Math.min(360, Math.max(0, Number(e.target.value))))}
                  style={{
                    width: '60px', padding: '6px 8px',
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', color: 'var(--text)',
                    fontSize: '13px', outline: 'none', textAlign: 'center',
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Color stops */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            {label('Color stops')}
            <button
              onClick={addStop}
              style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '5px 12px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                color: 'var(--text-2)', fontSize: '12px', fontWeight: 500, cursor: 'pointer',
              }}
            >
              <Plus size={12} /> Add stop
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {stops.map((stop, idx) => (
              <div key={stop.id} style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 12px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
              }}>
                {/* Color swatch + picker */}
                <div style={{ position: 'relative', width: '36px', height: '36px', flexShrink: 0 }}>
                  <div style={{
                    width: '36px', height: '36px',
                    borderRadius: 'var(--radius)', background: stop.color,
                    border: '2px solid var(--border)', cursor: 'pointer',
                  }} />
                  <input
                    type="color"
                    value={stop.color}
                    onChange={(e) => updateStop(stop.id, 'color', e.target.value)}
                    style={{
                      position: 'absolute', inset: 0, opacity: 0,
                      width: '100%', height: '100%', cursor: 'pointer', padding: 0, border: 'none',
                    }}
                  />
                </div>

                {/* Hex input */}
                <input
                  type="text"
                  value={stop.color}
                  onChange={(e) => {
                    const v = e.target.value
                    if (/^#[0-9a-fA-F]{0,6}$/.test(v)) updateStop(stop.id, 'color', v)
                  }}
                  style={{
                    width: '88px', padding: '7px 10px',
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', color: 'var(--text)',
                    fontSize: '13px', outline: 'none', fontFamily: 'var(--font-mono)',
                  }}
                />

                {/* Position */}
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={stop.pos}
                    onChange={(e) => updateStop(stop.id, 'pos', Number(e.target.value))}
                    style={{ flex: 1, accentColor: stop.color, cursor: 'pointer' }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <input
                      type="number"
                      value={stop.pos}
                      min={0}
                      max={100}
                      onChange={(e) => updateStop(stop.id, 'pos', Math.min(100, Math.max(0, Number(e.target.value))))}
                      style={{
                        width: '52px', padding: '6px 8px',
                        background: 'var(--surface)', border: '1px solid var(--border)',
                        borderRadius: 'var(--radius)', color: 'var(--text)',
                        fontSize: '13px', outline: 'none', textAlign: 'center',
                      }}
                    />
                    <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>%</span>
                  </div>
                </div>

                {/* Remove */}
                <button
                  onClick={() => removeStop(stop.id)}
                  disabled={stops.length <= 2}
                  style={{
                    background: 'none', border: 'none', cursor: stops.length <= 2 ? 'not-allowed' : 'pointer',
                    color: stops.length <= 2 ? 'var(--text-3)' : '#ef4444',
                    padding: '4px', borderRadius: 'var(--radius)',
                    display: 'flex', alignItems: 'center', opacity: stops.length <= 2 ? 0.4 : 1,
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* CSS Output */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            {label('Generated CSS')}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={copyCSS}
                style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  padding: '6px 12px',
                  background: copiedCSS ? 'rgba(34,197,94,0.12)' : 'var(--surface-2)',
                  border: `1px solid ${copiedCSS ? 'rgba(34,197,94,0.4)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius)',
                  color: copiedCSS ? '#22c55e' : 'var(--text-2)',
                  fontSize: '12px', fontWeight: 500, cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}
              >
                {copiedCSS ? <Check size={12} /> : <Copy size={12} />}
                {copiedCSS ? 'Copied!' : 'Copy CSS'}
              </button>
              <button
                onClick={exportPNG}
                style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  padding: '6px 12px',
                  background: 'var(--brand)', border: 'none',
                  borderRadius: 'var(--radius)',
                  color: '#fff', fontSize: '12px', fontWeight: 500, cursor: 'pointer',
                }}
              >
                <Download size={12} />
                Export PNG
              </button>
            </div>
          </div>
          <div style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '14px 16px',
          }}>
            <pre style={{
              margin: 0, fontFamily: 'var(--font-mono)', fontSize: '13px',
              color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: '1.7',
            }}>
              {cssOutput}
            </pre>
          </div>
        </div>

        {/* Tailwind output */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            {label('Tailwind CSS class')}
            <button
              onClick={copyTailwind}
              style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '6px 12px',
                background: copiedTW ? 'rgba(34,197,94,0.12)' : 'var(--surface-2)',
                border: `1px solid ${copiedTW ? 'rgba(34,197,94,0.4)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)',
                color: copiedTW ? '#22c55e' : 'var(--text-2)',
                fontSize: '12px', fontWeight: 500, cursor: 'pointer',
                transition: 'all 150ms ease',
              }}
            >
              {copiedTW ? <Check size={12} /> : <Copy size={12} />}
              {copiedTW ? 'Copied!' : 'Copy Tailwind'}
            </button>
          </div>
          <div style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '14px 16px',
          }}>
            <pre style={{
              margin: 0, fontFamily: 'var(--font-mono)', fontSize: '13px',
              color: type !== 'linear' ? 'var(--text-3)' : 'var(--text)',
              whiteSpace: 'pre-wrap', lineHeight: '1.7',
            }}>
              {tailwindOutput}
            </pre>
          </div>
        </div>

        {/* Presets */}
        <div>
          <label style={{
            fontSize: '13px', fontWeight: 500, color: 'var(--text-2)',
            display: 'block', marginBottom: '10px',
          }}>
            Preset gradients — click to apply
          </label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {PRESETS.map((preset) => {
              const bg = buildGradientCSS(preset.type, preset.angle, preset.stops)
              return (
                <button
                  key={preset.name}
                  onClick={() => loadPreset(preset)}
                  title={preset.name}
                  style={{
                    width: '52px', height: '52px',
                    borderRadius: 'var(--radius)',
                    background: bg,
                    border: '2px solid var(--border)',
                    cursor: 'pointer',
                    transition: 'transform 150ms ease, border-color 150ms ease',
                    position: 'relative',
                    flexShrink: 0,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.12)'
                    e.currentTarget.style.borderColor = 'var(--brand)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)'
                    e.currentTarget.style.borderColor = 'var(--border)'
                  }}
                />
              )
            })}
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
            {PRESETS.map((preset) => (
              <div
                key={preset.name}
                style={{
                  width: '52px', textAlign: 'center',
                  fontSize: '10px', color: 'var(--text-3)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {preset.name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </ToolWrapper>
  )
}
