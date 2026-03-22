import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LOWER = 'abcdefghijklmnopqrstuvwxyz'
const DIGITS = '0123456789'
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?'

function generate(length, opts) {
  let charset = LOWER
  if (opts.upper) charset += UPPER
  if (opts.digits) charset += DIGITS
  if (opts.symbols) charset += SYMBOLS
  if (!charset) return ''
  const arr = new Uint8Array(length)
  crypto.getRandomValues(arr)
  return Array.from(arr).map((b) => charset[b % charset.length]).join('')
}

export default function PasswordGenerator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('password-generator')
  const [length, setLength] = useState(16)
  const [opts, setOpts] = useState({ upper: true, digits: true, symbols: true })
  const [passwords, setPasswords] = useState([])

  const toggleOpt = (k) => setOpts((o) => ({ ...o, [k]: !o[k] }))

  const gen = async () => {
    setPasswords(Array.from({ length: 5 }, () => generate(length, opts)))
    await recordUsage()
  }

  const strength = (p) => {
    let s = 0
    if (/[A-Z]/.test(p)) s++
    if (/[0-9]/.test(p)) s++
    if (/[^a-zA-Z0-9]/.test(p)) s++
    if (p.length >= 16) s++
    if (s <= 1) return { label: 'Weak', color: 'var(--danger)' }
    if (s === 2) return { label: 'Fair', color: 'var(--warning)' }
    return { label: 'Strong', color: 'var(--success)' }
  }

  return (
    <ToolWrapper slug="password-generator">
      {/* Controls */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: '16px' }}>
        <div>
          <label style={{ fontSize: '13px', color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>
            Length: {length}
          </label>
          <input
            type="range" min={8} max={64} value={length}
            onChange={(e) => setLength(+e.target.value)}
            style={{ width: '160px', accentColor: 'var(--brand)' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {[['upper', 'A-Z'], ['digits', '0-9'], ['symbols', '!@#']].map(([k, l]) => (
            <label key={k} style={{ display: 'flex', alignItems: 'center', gap: '6px',
              cursor: 'pointer', fontSize: '13px', color: 'var(--text-2)' }}>
              <input type="checkbox" checked={opts[k]} onChange={() => toggleOpt(k)}
                style={{ accentColor: 'var(--brand)' }} />
              {l}
            </label>
          ))}
        </div>
        <Button variant="primary" size="md" onClick={gen}>Generate</Button>
      </div>

      {passwords.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {passwords.map((p, i) => {
            const s = strength(p)
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '12px 14px', flexWrap: 'wrap',
              }}>
                <code style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: '14px', wordBreak: 'break-all' }}>
                  {p}
                </code>
                <span style={{ fontSize: '11px', color: s.color, fontWeight: 600, flexShrink: 0 }}>
                  {s.label}
                </span>
                <CopyButton text={p} size="sm" />
              </div>
            )
          })}
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
