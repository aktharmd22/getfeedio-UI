import React, { useState, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useToolUsage } from '@/hooks/useToolUsage'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { ArrowLeftRight, Check, X } from 'lucide-react'

// ── Contrast math ─────────────────────────────────────────────────
function hexToRgb(hex) {
  const h = hex.replace('#', '')
  const full = h.length === 3
    ? h.split('').map(c => c + c).join('')
    : h
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  }
}

function linearize(c) {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

function relativeLuminance({ r, g, b }) {
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)
}

function contrastRatio(hex1, hex2) {
  const L1 = relativeLuminance(hexToRgb(hex1))
  const L2 = relativeLuminance(hexToRgb(hex2))
  const lighter = Math.max(L1, L2)
  const darker = Math.min(L1, L2)
  return (lighter + 0.05) / (darker + 0.05)
}

function isValidHex(hex) {
  return /^#([0-9A-Fa-f]{3}){1,2}$/.test(hex)
}

function normalizeHex(raw) {
  const cleaned = raw.startsWith('#') ? raw : '#' + raw
  if (/^#[0-9A-Fa-f]{3}$/.test(cleaned)) {
    const [, a, b, c] = cleaned
    return `#${a}${a}${b}${b}${c}${c}`
  }
  return cleaned
}

// ── Preset pairs ──────────────────────────────────────────────────
const PRESETS = [
  { label: 'Black on White', text: '#000000', bg: '#ffffff' },
  { label: 'White on Black', text: '#ffffff', bg: '#000000' },
  { label: 'Navy on White', text: '#1a3a6b', bg: '#ffffff' },
  { label: 'White on Blue', text: '#ffffff', bg: '#2563eb' },
  { label: 'Dark on Yellow', text: '#1c1c1c', bg: '#fbbf24' },
  { label: 'White on Green', text: '#ffffff', bg: '#16a34a' },
  { label: 'White on Red', text: '#ffffff', bg: '#dc2626' },
  { label: 'Dark on Pink', text: '#1c1c1c', bg: '#f9a8d4' },
  { label: 'Gray on White', text: '#6b7280', bg: '#ffffff' },
  { label: 'White on Purple', text: '#ffffff', bg: '#7c3aed' },
]

const PREVIEW_SIZES = [12, 16, 24, 32]

export default function ColorContrastChecker() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('color-contrast-checker')

  const [textColor, setTextColor] = useState('#1c1c1e')
  const [bgColor, setBgColor] = useState('#ffffff')
  const [textHexInput, setTextHexInput] = useState('#1c1c1e')
  const [bgHexInput, setBgHexInput] = useState('#ffffff')

  const ratio = contrastRatio(
    isValidHex(textColor) ? textColor : '#000000',
    isValidHex(bgColor) ? bgColor : '#ffffff',
  )
  const ratioDisplay = ratio.toFixed(2)

  const passAA = ratio >= 4.5
  const passAALarge = ratio >= 3
  const passAAA = ratio >= 7

  const handleTextPicker = (val) => {
    setTextColor(val)
    setTextHexInput(val)
    recordUsage()
  }

  const handleBgPicker = (val) => {
    setBgColor(val)
    setBgHexInput(val)
    recordUsage()
  }

  const handleTextHex = (val) => {
    setTextHexInput(val)
    const norm = normalizeHex(val)
    if (isValidHex(norm)) setTextColor(norm)
  }

  const handleBgHex = (val) => {
    setBgHexInput(val)
    const norm = normalizeHex(val)
    if (isValidHex(norm)) setBgColor(norm)
  }

  const handleSwap = () => {
    setTextColor(bgColor)
    setBgColor(textColor)
    setTextHexInput(bgColor)
    setBgHexInput(textColor)
  }

  const applyPreset = (preset) => {
    setTextColor(preset.text)
    setBgColor(preset.bg)
    setTextHexInput(preset.text)
    setBgHexInput(preset.bg)
    recordUsage()
  }

  const PassBadge = ({ pass, label }) => (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '10px 14px',
      background: 'var(--surface-2)',
      border: `1px solid var(--border)`,
      borderRadius: 'var(--radius)',
    }}>
      <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)' }}>{label}</span>
      <span style={{
        display: 'flex', alignItems: 'center', gap: '4px',
        padding: '3px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 700,
        background: pass ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.12)',
        color: pass ? '#16a34a' : '#dc2626',
        border: `1px solid ${pass ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.25)'}`,
      }}>
        {pass ? <Check size={12} /> : <X size={12} />}
        {pass ? 'Pass' : 'Fail'}
      </span>
    </div>
  )

  return (
    <ToolWrapper slug="color-contrast-checker">
      {/* ── Color pickers ── */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', maxWidth: '680px' }}>
        {/* Text color */}
        <div style={{ flex: '1 1 280px' }}>
          <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>
            Text Color
          </label>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: '56px', height: '56px', flexShrink: 0 }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: 'var(--radius)',
                background: isValidHex(textColor) ? textColor : '#000',
                border: '2px solid var(--border)', cursor: 'pointer',
                overflow: 'hidden',
              }}>
                <input
                  type="color"
                  value={isValidHex(textColor) ? textColor : '#000000'}
                  onChange={e => handleTextPicker(e.target.value)}
                  style={{
                    position: 'absolute', inset: 0, width: '200%', height: '200%',
                    opacity: 0, cursor: 'pointer', transform: 'translate(-25%, -25%)',
                  }}
                />
              </div>
            </div>
            <input
              type="text"
              value={textHexInput}
              onChange={e => handleTextHex(e.target.value)}
              maxLength={7}
              style={{
                flex: 1, padding: '10px 12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '14px', fontFamily: 'var(--font-mono)',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Swap button */}
        <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '4px' }}>
          <button onClick={handleSwap} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: '40px', height: '40px', borderRadius: 'var(--radius)',
            border: '1px solid var(--border)', background: 'var(--surface-2)',
            color: 'var(--text-2)', cursor: 'pointer',
            transition: 'all 150ms ease',
          }}
            title="Swap colors"
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--brand)'; e.currentTarget.style.color = 'var(--brand)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)' }}
          >
            <ArrowLeftRight size={16} />
          </button>
        </div>

        {/* Background color */}
        <div style={{ flex: '1 1 280px' }}>
          <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>
            Background Color
          </label>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: '56px', height: '56px', flexShrink: 0 }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: 'var(--radius)',
                background: isValidHex(bgColor) ? bgColor : '#fff',
                border: '2px solid var(--border)', cursor: 'pointer',
                overflow: 'hidden',
              }}>
                <input
                  type="color"
                  value={isValidHex(bgColor) ? bgColor : '#ffffff'}
                  onChange={e => handleBgPicker(e.target.value)}
                  style={{
                    position: 'absolute', inset: 0, width: '200%', height: '200%',
                    opacity: 0, cursor: 'pointer', transform: 'translate(-25%, -25%)',
                  }}
                />
              </div>
            </div>
            <input
              type="text"
              value={bgHexInput}
              onChange={e => handleBgHex(e.target.value)}
              maxLength={7}
              style={{
                flex: 1, padding: '10px 12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '14px', fontFamily: 'var(--font-mono)',
                outline: 'none',
              }}
            />
          </div>
        </div>
      </div>

      {/* ── Live preview ── */}
      <div style={{
        marginTop: '24px', maxWidth: '680px',
        background: isValidHex(bgColor) ? bgColor : '#fff',
        border: '1px solid var(--border)', borderRadius: 'var(--radius)',
        padding: '24px',
      }}>
        {PREVIEW_SIZES.map(size => (
          <p key={size} style={{
            fontSize: `${size}px`,
            color: isValidHex(textColor) ? textColor : '#000',
            margin: size === PREVIEW_SIZES[PREVIEW_SIZES.length - 1] ? 0 : '0 0 12px',
            lineHeight: 1.4,
          }}>
            The quick brown fox — {size}px
          </p>
        ))}
      </div>

      {/* ── Ratio + compliance ── */}
      <div style={{ marginTop: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap', maxWidth: '680px' }}>
        {/* Ratio */}
        <div style={{
          flex: '0 0 auto', minWidth: '160px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: '24px 32px',
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
        }}>
          <span style={{
            fontSize: '42px', fontWeight: 800,
            fontFamily: 'var(--font-mono)',
            color: ratio >= 4.5 ? '#16a34a' : ratio >= 3 ? '#d97706' : '#dc2626',
            lineHeight: 1,
          }}>
            {ratioDisplay}
          </span>
          <span style={{ fontSize: '13px', color: 'var(--text-3)', marginTop: '6px' }}>:1 contrast ratio</span>
        </div>

        {/* Compliance */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '220px' }}>
          <PassBadge pass={passAA} label="WCAG AA — Normal text (4.5:1)" />
          <PassBadge pass={passAALarge} label="WCAG AA — Large text (3:1)" />
          <PassBadge pass={passAAA} label="WCAG AAA — Normal text (7:1)" />
        </div>
      </div>

      {/* ── Preset pairs ── */}
      <div style={{ marginTop: '28px', maxWidth: '680px' }}>
        <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', marginBottom: '10px' }}>
          Preset color pairs
        </p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => applyPreset(preset)}
              title={preset.label}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '6px 12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                cursor: 'pointer', fontSize: '12px', color: 'var(--text-2)',
                transition: 'all 150ms ease',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--brand)'; e.currentTarget.style.color = 'var(--text)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)' }}
            >
              <span style={{
                display: 'inline-block', width: '14px', height: '14px',
                background: preset.text, borderRadius: '2px',
                border: '1px solid var(--border)',
              }} />
              <span style={{
                display: 'inline-block', width: '14px', height: '14px',
                background: preset.bg, borderRadius: '2px',
                border: '1px solid var(--border)',
              }} />
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
