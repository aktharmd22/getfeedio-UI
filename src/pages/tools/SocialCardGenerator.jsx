import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Download, Image, Monitor, Square, Type, Palette } from 'lucide-react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

const PLATFORMS = [
  { id: 'twitter', label: 'Twitter/X Card', w: 1200, h: 628 },
  { id: 'og', label: 'OG Image', w: 1200, h: 630 },
  { id: 'instagram', label: 'Instagram Square', w: 1080, h: 1080 },
]

const DIRECTIONS = [
  { id: 'to right', label: '→' },
  { id: 'to bottom right', label: '↘' },
  { id: 'to bottom', label: '↓' },
  { id: 'to bottom left', label: '↙' },
]

const DEFAULT = {
  platform: 'twitter',
  bgType: 'gradient',
  bgColor: '#1e3a5f',
  gradColor1: '#1e3a5f',
  gradColor2: '#2563eb',
  gradDir: 'to bottom right',
  title: 'Your Headline Here',
  subtitle: 'A short supporting tagline or description',
  footer: 'yourwebsite.com',
  textColor: '#ffffff',
  titleSize: 56,
  accentShape: 'bottom-bar',
  logoData: null,
}

function drawCanvas(canvas, opts) {
  if (!canvas) return
  const { platform, bgType, bgColor, gradColor1, gradColor2, gradDir, title, subtitle, footer, textColor, titleSize, accentShape, logoData } = opts
  const plat = PLATFORMS.find(p => p.id === platform) || PLATFORMS[0]
  const W = plat.w
  const H = plat.h
  canvas.width = W
  canvas.height = H

  const ctx = canvas.getContext('2d')

  // Background
  if (bgType === 'solid') {
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, W, H)
  } else {
    // Parse gradient direction to x0,y0,x1,y1
    const dirMap = {
      'to right': [0, 0, W, 0],
      'to bottom right': [0, 0, W, H],
      'to bottom': [0, 0, 0, H],
      'to bottom left': [W, 0, 0, H],
    }
    const [x0, y0, x1, y1] = dirMap[gradDir] || [0, 0, W, H]
    const grad = ctx.createLinearGradient(x0, y0, x1, y1)
    grad.addColorStop(0, gradColor1)
    grad.addColorStop(1, gradColor2)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)
  }

  const pad = Math.round(W * 0.07)

  // Accent shape — bottom bar
  if (accentShape === 'bottom-bar') {
    const barH = Math.round(H * 0.012)
    ctx.fillStyle = hexWithAlpha(textColor, 0.4)
    ctx.fillRect(0, H - barH, W, barH)
    // Bright accent segment
    ctx.fillStyle = textColor
    ctx.fillRect(pad, H - barH, Math.round(W * 0.15), barH)
  }

  // Corner accent
  if (accentShape === 'corner') {
    const size = Math.round(W * 0.12)
    ctx.fillStyle = hexWithAlpha(textColor, 0.25)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(size * 2, 0)
    ctx.lineTo(0, size * 2)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = textColor
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(size, 0)
    ctx.lineTo(0, size)
    ctx.closePath()
    ctx.fill()
  }

  // Logo
  const logoPromise = logoData
    ? new Promise(resolve => {
        const img = new window.Image()
        img.onload = () => {
          const logoSize = Math.round(H * 0.09)
          const logoX = W - pad - logoSize
          const logoY = pad
          // Circular clip
          ctx.save()
          ctx.beginPath()
          ctx.arc(logoX + logoSize / 2, logoY + logoSize / 2, logoSize / 2, 0, Math.PI * 2)
          ctx.clip()
          ctx.drawImage(img, logoX, logoY, logoSize, logoSize)
          ctx.restore()
          resolve()
        }
        img.onerror = resolve
        img.src = logoData
      })
    : Promise.resolve()

  logoPromise.then(() => {
    // Text rendering
    ctx.fillStyle = textColor
    ctx.textBaseline = 'top'

    // Title
    const titleSz = Math.max(24, Math.min(titleSize, 80))
    ctx.font = `700 ${titleSz}px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
    const maxW = W - pad * 2
    const titleLines = wrapText(ctx, title || 'Your Headline', maxW)

    const subtitleSz = Math.round(titleSz * 0.45)
    const footerSz = Math.round(titleSz * 0.3)

    // Vertical centering
    const totalTextH = titleLines.length * (titleSz * 1.2) + (subtitle ? subtitleSz * 1.4 + 16 : 0)
    let textY = (H - totalTextH) / 2

    // Title lines
    ctx.font = `700 ${titleSz}px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
    titleLines.forEach(line => {
      ctx.fillText(line, pad, textY)
      textY += titleSz * 1.2
    })

    // Subtitle
    if (subtitle) {
      textY += 16
      ctx.font = `400 ${subtitleSz}px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
      ctx.fillStyle = hexWithAlpha(textColor, 0.8)
      const subLines = wrapText(ctx, subtitle, maxW)
      subLines.forEach(line => {
        ctx.fillText(line, pad, textY)
        textY += subtitleSz * 1.4
      })
    }

    // Footer
    if (footer) {
      ctx.font = `500 ${footerSz}px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
      ctx.fillStyle = hexWithAlpha(textColor, 0.55)
      ctx.textBaseline = 'bottom'
      ctx.fillText(footer, pad, H - pad * 0.8)
    }
  })
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

function hexWithAlpha(hex, alpha) {
  try {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return `rgba(${r},${g},${b},${alpha})`
  } catch {
    return hex
  }
}

/* ── Control helpers ──────────────────────────────── */
function CtrlLabel({ children }) {
  return <div style={{ fontSize: '12px', color: 'var(--text-2)', fontWeight: 500, marginBottom: '6px' }}>{children}</div>
}

function ColorPicker({ label, value, onChange }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      {label && <CtrlLabel>{label}</CtrlLabel>}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input type="color" value={value} onChange={e => onChange(e.target.value)}
          style={{ width: '36px', height: '30px', padding: '0', border: '1px solid var(--border)', borderRadius: '4px', cursor: 'pointer', background: 'none' }} />
        <span style={{ fontSize: '12px', color: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}>{value.toUpperCase()}</span>
      </div>
    </div>
  )
}

function TextInput({ label, value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      {label && <CtrlLabel>{label}</CtrlLabel>}
      <input
        type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{
          width: '100%', padding: '8px 10px', borderRadius: 'var(--radius)',
          border: '1px solid var(--border)', background: 'var(--surface)',
          color: 'var(--text)', fontSize: '13px', outline: 'none', boxSizing: 'border-box',
        }}
      />
    </div>
  )
}

function ChipGroup({ label, options, value, onChange }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      {label && <CtrlLabel>{label}</CtrlLabel>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {options.map(opt => (
          <button key={opt.id} onClick={() => onChange(opt.id)} style={{
            padding: '5px 12px', borderRadius: 'var(--radius)',
            border: `1px solid ${value === opt.id ? 'var(--brand)' : 'var(--border)'}`,
            background: value === opt.id ? 'var(--brand-dim)' : 'var(--surface-2)',
            color: value === opt.id ? 'var(--brand)' : 'var(--text-2)',
            fontSize: '12px', fontWeight: 500, cursor: 'pointer', transition: 'all 120ms',
          }}>{opt.label}</button>
        ))}
      </div>
    </div>
  )
}

/* ── Main ───────────────────────────────────────────── */
export default function SocialCardGenerator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('social-card-generator')
  const [opts, setOpts] = useState(DEFAULT)
  const canvasRef = useRef(null)
  const rafRef = useRef(null)

  const update = (patch) => {
    setOpts(prev => ({ ...prev, ...patch }))
    recordUsage()
  }

  // Re-draw whenever opts change
  useEffect(() => {
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      drawCanvas(canvasRef.current, opts)
    })
  }, [opts])

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => update({ logoData: ev.target.result })
    reader.readAsDataURL(file)
  }

  const downloadPng = () => {
    recordUsage()
    // Draw at full res first
    const fullCanvas = document.createElement('canvas')
    drawCanvas(fullCanvas, opts)
    // Wait a tick for async logo
    setTimeout(() => {
      const link = document.createElement('a')
      link.download = `social-card-${opts.platform}.png`
      link.href = fullCanvas.toDataURL('image/png')
      link.click()
    }, 200)
  }

  const plat = PLATFORMS.find(p => p.id === opts.platform) || PLATFORMS[0]

  // Scale canvas preview to fit within 600px wide
  const PREVIEW_W = 600
  const previewScale = PREVIEW_W / plat.w
  const previewH = Math.round(plat.h * previewScale)

  return (
    <ToolWrapper slug="social-card-generator">
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>

        {/* ── LEFT: Controls ── */}
        <div style={{ flex: '0 0 280px', minWidth: '240px', overflowY: 'auto', maxHeight: '85vh', paddingRight: '4px' }}>

          {/* Platform */}
          <div style={{ marginBottom: '16px', padding: '12px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Monitor size={14} color="var(--brand)" /> Platform
            </div>
            {PLATFORMS.map(p => (
              <button key={p.id} onClick={() => update({ platform: p.id })} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                width: '100%', padding: '8px 10px', borderRadius: 'var(--radius)',
                border: `1px solid ${opts.platform === p.id ? 'var(--brand)' : 'var(--border)'}`,
                background: opts.platform === p.id ? 'var(--brand-dim)' : 'transparent',
                color: opts.platform === p.id ? 'var(--brand)' : 'var(--text-2)',
                fontSize: '12px', fontWeight: 500, cursor: 'pointer', marginBottom: '6px',
                transition: 'all 120ms',
              }}>
                <span>{p.label}</span>
                <span style={{ opacity: 0.6, fontSize: '11px', fontFamily: 'var(--font-mono)' }}>{p.w}×{p.h}</span>
              </button>
            ))}
          </div>

          {/* Background */}
          <div style={{ marginBottom: '16px', padding: '12px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Palette size={14} color="var(--brand)" /> Background
            </div>
            <ChipGroup
              label="Type"
              options={[{ id: 'solid', label: 'Solid Color' }, { id: 'gradient', label: 'Gradient' }]}
              value={opts.bgType}
              onChange={v => update({ bgType: v })}
            />
            {opts.bgType === 'solid'
              ? <ColorPicker label="Color" value={opts.bgColor} onChange={v => update({ bgColor: v })} />
              : (
                <>
                  <ColorPicker label="Color 1" value={opts.gradColor1} onChange={v => update({ gradColor1: v })} />
                  <ColorPicker label="Color 2" value={opts.gradColor2} onChange={v => update({ gradColor2: v })} />
                  <ChipGroup
                    label="Direction"
                    options={DIRECTIONS}
                    value={opts.gradDir}
                    onChange={v => update({ gradDir: v })}
                  />
                </>
              )
            }
          </div>

          {/* Text */}
          <div style={{ marginBottom: '16px', padding: '12px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Type size={14} color="var(--brand)" /> Text
            </div>
            <TextInput label="Title" value={opts.title} onChange={v => update({ title: v })} placeholder="Your bold headline" />
            <TextInput label="Subtitle" value={opts.subtitle} onChange={v => update({ subtitle: v })} placeholder="Supporting text" />
            <TextInput label="Footer" value={opts.footer} onChange={v => update({ footer: v })} placeholder="yourwebsite.com" />
            <ColorPicker label="Text Color" value={opts.textColor} onChange={v => update({ textColor: v })} />
            <div style={{ marginBottom: '12px' }}>
              <CtrlLabel>Title Size — {opts.titleSize}px</CtrlLabel>
              <input
                type="range" min={24} max={80} value={opts.titleSize}
                onChange={e => update({ titleSize: Number(e.target.value) })}
                style={{ width: '100%', accentColor: 'var(--brand)' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-3)' }}>
                <span>24px</span><span>80px</span>
              </div>
            </div>
          </div>

          {/* Logo / Icon */}
          <div style={{ marginBottom: '16px', padding: '12px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Image size={14} color="var(--brand)" /> Logo / Icon
            </div>
            <label style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '8px 14px', borderRadius: 'var(--radius)',
              border: '1px dashed var(--border)', cursor: 'pointer',
              fontSize: '12px', color: 'var(--text-2)', gap: '6px',
            }}>
              <Image size={13} /> Upload Image
              <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} />
            </label>
            {opts.logoData && (
              <button onClick={() => update({ logoData: null })} style={{
                marginTop: '8px', fontSize: '11px', color: 'var(--text-3)',
                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              }}>
                Remove logo
              </button>
            )}
          </div>

          {/* Accent shape */}
          <div style={{ marginBottom: '16px', padding: '12px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Square size={14} color="var(--brand)" /> Accent Shape
            </div>
            <ChipGroup
              options={[
                { id: 'none', label: 'None' },
                { id: 'bottom-bar', label: 'Bottom Bar' },
                { id: 'corner', label: 'Corner' },
              ]}
              value={opts.accentShape}
              onChange={v => update({ accentShape: v })}
            />
          </div>
        </div>

        {/* ── RIGHT: Preview + Download ── */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '12px', fontSize: '12px', color: 'var(--text-3)' }}>
            Live Preview — {plat.label} ({plat.w}×{plat.h}px)
          </div>

          {/* Canvas preview */}
          <div style={{
            border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)',
            overflow: 'hidden', background: '#111', lineHeight: 0,
            width: `${PREVIEW_W}px`, maxWidth: '100%',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          }}>
            <canvas
              ref={canvasRef}
              style={{ width: `${PREVIEW_W}px`, height: `${previewH}px`, display: 'block' }}
            />
          </div>

          {/* Download button */}
          <div style={{ marginTop: '16px' }}>
            <button
              onClick={downloadPng}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '10px 24px', borderRadius: 'var(--radius)',
                background: 'var(--brand)', color: '#fff',
                border: 'none', fontWeight: 600, fontSize: '14px', cursor: 'pointer',
              }}
            >
              <Download size={15} /> Download PNG
            </button>
            <span style={{ marginLeft: '12px', fontSize: '12px', color: 'var(--text-3)' }}>
              Full resolution · {plat.w}×{plat.h}px
            </span>
          </div>
        </div>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
