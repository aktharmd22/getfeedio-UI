import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

export default function DiscountCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('discount-calculator')
  const [mode, setMode] = useState('find-price') // find-price or find-percent
  const [original, setOriginal] = useState('')
  const [discount, setDiscount] = useState('')
  const [salePrice, setSalePrice] = useState('')

  const calc = useMemo(() => {
    if (mode === 'find-price') {
      const orig = parseFloat(original) || 0
      const pct = parseFloat(discount) || 0
      if (!orig || !pct) return null
      const saved = orig * pct / 100
      return { saved, finalPrice: orig - saved, pct, orig }
    } else {
      const orig = parseFloat(original) || 0
      const sale = parseFloat(salePrice) || 0
      if (!orig || !sale || sale >= orig) return null
      const saved = orig - sale
      const pct = (saved / orig) * 100
      return { saved, finalPrice: sale, pct, orig }
    }
  }, [mode, original, discount, salePrice])

  const handleChange = () => recordUsage()

  return (
    <ToolWrapper slug="discount-calculator">
      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { value: 'find-price', label: 'Find sale price' },
          { value: 'find-percent', label: 'Find discount %' },
        ].map((m) => (
          <button key={m.value} onClick={() => setMode(m.value)} style={{
            padding: '8px 16px', borderRadius: 'var(--radius)',
            border: `1px solid ${mode === m.value ? 'var(--brand)' : 'var(--border)'}`,
            background: mode === m.value ? 'var(--brand-dim)' : 'transparent',
            color: mode === m.value ? 'var(--brand)' : 'var(--text-2)',
            fontSize: '13px', fontWeight: 500, cursor: 'pointer', transition: 'all 150ms ease',
          }}>{m.label}</button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input
            label="Original Price"
            type="number"
            placeholder="e.g. 1500"
            value={original}
            onChange={(e) => { setOriginal(e.target.value); handleChange() }}
          />
          {mode === 'find-price' ? (
            <Input
              label="Discount (%)"
              type="number"
              placeholder="e.g. 20"
              value={discount}
              onChange={(e) => { setDiscount(e.target.value); handleChange() }}
            />
          ) : (
            <Input
              label="Sale Price"
              type="number"
              placeholder="e.g. 1200"
              value={salePrice}
              onChange={(e) => { setSalePrice(e.target.value); handleChange() }}
            />
          )}
        </div>

        {calc && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { label: 'Original Price', value: calc.orig.toFixed(2) },
              { label: 'Discount', value: `${calc.pct.toFixed(2)}%`, accent: true },
              { label: 'You Save', value: calc.saved.toFixed(2), green: true },
              { label: 'Final Price', value: calc.finalPrice.toFixed(2), bold: true },
            ].map((row) => (
              <div key={row.label} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 16px', borderRadius: 'var(--radius)',
                background: row.bold ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${row.bold ? 'rgba(46,126,239,0.3)' : 'var(--border)'}`,
              }}>
                <span style={{ fontSize: '14px', color: 'var(--text-2)' }}>{row.label}</span>
                <span style={{
                  fontSize: row.bold ? '20px' : '16px',
                  fontWeight: row.bold ? 800 : 600,
                  fontFamily: 'var(--font-mono)',
                  color: row.bold || row.accent ? 'var(--brand)' : row.green ? '#22c55e' : 'var(--text)',
                }}>
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
