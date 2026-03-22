import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { Copy, CheckCircle2 } from 'lucide-react'

const BASES = [
  { base: 2, label: 'Binary', prefix: '0b', chars: '0-1' },
  { base: 8, label: 'Octal', prefix: '0o', chars: '0-7' },
  { base: 10, label: 'Decimal', prefix: '', chars: '0-9' },
  { base: 16, label: 'Hexadecimal', prefix: '0x', chars: '0-9, A-F' },
]

function isValidForBase(val, base) {
  if (!val) return true
  const validChars = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }
  return validChars[base].test(val)
}

export default function NumberBaseConverter() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('number-base-converter')
  const [inputs, setInputs] = useState({ 2: '', 8: '', 10: '', 16: '' })
  const [copied, setCopied] = useState('')

  const handleInput = async (base, value) => {
    const v = value.toUpperCase()
    if (!isValidForBase(v, base)) return
    await recordUsage()
    if (!v) { setInputs({ 2: '', 8: '', 10: '', 16: '' }); return }
    try {
      const decimal = parseInt(v, base)
      if (isNaN(decimal) || decimal > Number.MAX_SAFE_INTEGER) return
      setInputs({
        2: decimal.toString(2),
        8: decimal.toString(8),
        10: decimal.toString(10),
        16: decimal.toString(16).toUpperCase(),
      })
    } catch { /* noop */ }
  }

  const copy = (val, id) => {
    navigator.clipboard.writeText(val)
    setCopied(id)
    setTimeout(() => setCopied(''), 2000)
  }

  return (
    <ToolWrapper slug="number-base-converter">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '540px' }}>
        {BASES.map((b) => (
          <div key={b.base} style={{
            display: 'flex', gap: '10px', alignItems: 'center',
            padding: '14px 16px', borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)', background: 'var(--surface-2)',
          }}>
            <div style={{ minWidth: '120px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--brand)', marginBottom: '2px' }}>
                Base {b.base}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{b.label}</div>
              <div style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '1px' }}>{b.chars}</div>
            </div>
            <input
              value={inputs[b.base]}
              onChange={(e) => handleInput(b.base, e.target.value)}
              placeholder={b.base === 10 ? '0' : `Enter ${b.label.toLowerCase()}…`}
              style={{
                flex: 1, padding: '10px 12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface)',
                color: 'var(--text)', fontSize: '15px', fontFamily: 'var(--font-mono)',
                fontWeight: 600, outline: 'none', letterSpacing: '0.04em',
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
            />
            {inputs[b.base] && (
              <button onClick={() => copy(inputs[b.base], b.base)} style={{
                padding: '8px 10px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'transparent',
                color: 'var(--brand)', cursor: 'pointer', flexShrink: 0,
              }}>
                {copied === b.base ? <CheckCircle2 size={14} /> : <Copy size={14} />}
              </button>
            )}
          </div>
        ))}

        <p style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: 1.5 }}>
          Type a value in any field — all others update instantly. Supports integers up to 2⁵³.
        </p>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
