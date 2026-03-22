import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

const SLABS = [5, 12, 18, 28]

export default function GstCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('gst-calculator')
  const [amount, setAmount] = useState('')
  const [slab, setSlab] = useState(18)
  const [mode, setMode] = useState('exclusive') // exclusive = add GST, inclusive = extract

  const num = parseFloat(amount) || 0
  const rate = slab / 100

  const gstAmount = mode === 'exclusive'
    ? (num * rate).toFixed(2)
    : (num - num / (1 + rate)).toFixed(2)

  const base = mode === 'exclusive' ? num.toFixed(2) : (num / (1 + rate)).toFixed(2)
  const total = mode === 'exclusive' ? (num + num * rate).toFixed(2) : num.toFixed(2)

  const handleChange = (v) => { setAmount(v); recordUsage() }

  return (
    <ToolWrapper slug="gst-calculator">
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Input
          label="Amount (₹)"
          type="number"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => handleChange(e.target.value)}
        />

        {/* Slab selector */}
        <div>
          <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>
            GST rate
          </label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {SLABS.map((s) => (
              <button key={s} onClick={() => setSlab(s)} style={{
                padding: '8px 18px', borderRadius: 'var(--radius)',
                border: `1px solid ${slab === s ? 'var(--brand)' : 'var(--border)'}`,
                background: slab === s ? 'var(--brand-dim)' : 'transparent',
                color: slab === s ? 'var(--brand)' : 'var(--text-2)',
                fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                transition: 'all 150ms ease',
              }}>
                {s}%
              </button>
            ))}
          </div>
        </div>

        {/* Mode */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {['exclusive', 'inclusive'].map((m) => (
            <button key={m} onClick={() => setMode(m)} style={{
              padding: '7px 16px', borderRadius: 'var(--radius)',
              border: `1px solid ${mode === m ? 'var(--brand)' : 'var(--border)'}`,
              background: mode === m ? 'var(--brand-dim)' : 'transparent',
              color: mode === m ? 'var(--brand)' : 'var(--text-2)',
              fontSize: '13px', cursor: 'pointer', fontWeight: 500,
              transition: 'all 150ms ease',
              textTransform: 'capitalize',
            }}>
              {m === 'exclusive' ? 'Add GST' : 'Extract GST'}
            </button>
          ))}
        </div>
      </div>

      {amount && (
        <div style={{
          marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '8px',
          maxWidth: '380px',
        }}>
          {[
            { label: 'Base amount', value: `₹${base}` },
            { label: `GST (${slab}%)`, value: `₹${gstAmount}`, accent: true },
            { label: 'Total amount', value: `₹${total}`, bold: true },
          ].map((row) => (
            <div key={row.label} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '12px 16px',
              background: row.bold ? 'var(--brand-dim)' : 'var(--surface-2)',
              border: `1px solid ${row.bold ? 'rgba(46,126,239,0.3)' : 'var(--border)'}`,
              borderRadius: 'var(--radius)',
            }}>
              <span style={{ fontSize: '14px', color: 'var(--text-2)' }}>{row.label}</span>
              <span style={{
                fontSize: row.bold ? '18px' : '15px',
                fontWeight: row.bold ? 700 : 500,
                color: row.accent || row.bold ? 'var(--brand)' : 'var(--text)',
                fontFamily: 'var(--font-mono)',
              }}>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
