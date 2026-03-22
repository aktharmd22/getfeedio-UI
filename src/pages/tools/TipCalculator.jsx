import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

const TIP_PRESETS = [10, 15, 18, 20, 25]

export default function TipCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('tip-calculator')
  const [bill, setBill] = useState('')
  const [tipPct, setTipPct] = useState(15)
  const [customTip, setCustomTip] = useState('')
  const [useCustom, setUseCustom] = useState(false)
  const [people, setPeople] = useState('1')

  const effectiveTip = useCustom ? (parseFloat(customTip) || 0) : tipPct

  const calc = useMemo(() => {
    const b = parseFloat(bill) || 0
    const n = parseInt(people) || 1
    if (!b) return null
    const tipAmt = b * effectiveTip / 100
    const total = b + tipAmt
    return {
      tipAmt, total,
      tipPerPerson: tipAmt / n,
      totalPerPerson: total / n,
      billPerPerson: b / n,
    }
  }, [bill, effectiveTip, people])

  const handleChange = () => recordUsage()

  return (
    <ToolWrapper slug="tip-calculator">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input
            label="Bill Amount"
            type="number"
            placeholder="e.g. 1200"
            value={bill}
            onChange={(e) => { setBill(e.target.value); handleChange() }}
          />

          <div>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>
              Tip Percentage
            </label>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
              {TIP_PRESETS.map((t) => (
                <button key={t} onClick={() => { setTipPct(t); setUseCustom(false) }} style={{
                  padding: '7px 13px', borderRadius: 'var(--radius)',
                  border: `1px solid ${!useCustom && tipPct === t ? 'var(--brand)' : 'var(--border)'}`,
                  background: !useCustom && tipPct === t ? 'var(--brand-dim)' : 'transparent',
                  color: !useCustom && tipPct === t ? 'var(--brand)' : 'var(--text-2)',
                  fontSize: '13px', fontWeight: 500, cursor: 'pointer', transition: 'all 150ms ease',
                }}>{t}%</button>
              ))}
              <button onClick={() => setUseCustom(true)} style={{
                padding: '7px 13px', borderRadius: 'var(--radius)',
                border: `1px solid ${useCustom ? 'var(--brand)' : 'var(--border)'}`,
                background: useCustom ? 'var(--brand-dim)' : 'transparent',
                color: useCustom ? 'var(--brand)' : 'var(--text-2)',
                fontSize: '13px', fontWeight: 500, cursor: 'pointer', transition: 'all 150ms ease',
              }}>Custom</button>
            </div>
            {useCustom && (
              <Input
                label="Custom tip %"
                type="number"
                placeholder="e.g. 12"
                value={customTip}
                onChange={(e) => { setCustomTip(e.target.value); handleChange() }}
                style={{ maxWidth: '140px' }}
              />
            )}
          </div>

          <Input
            label="Split between (people)"
            type="number"
            placeholder="1"
            value={people}
            onChange={(e) => { setPeople(e.target.value); handleChange() }}
          />
        </div>

        {calc && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { label: 'Bill', value: calc.billPerPerson.toFixed(2), suffix: people > 1 ? '/person' : '' },
              { label: `Tip (${effectiveTip}%)`, value: calc.tipPerPerson.toFixed(2), suffix: people > 1 ? '/person' : '', accent: true },
              { label: 'Total', value: calc.totalPerPerson.toFixed(2), suffix: people > 1 ? '/person' : '', bold: true },
            ].map((row) => (
              <div key={row.label} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 16px', borderRadius: 'var(--radius)',
                background: row.bold ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${row.bold ? 'rgba(46,126,239,0.3)' : 'var(--border)'}`,
              }}>
                <span style={{ fontSize: '14px', color: 'var(--text-2)' }}>
                  {row.label} {row.suffix && <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{row.suffix}</span>}
                </span>
                <span style={{
                  fontSize: row.bold ? '20px' : '16px', fontWeight: row.bold ? 800 : 600,
                  fontFamily: 'var(--font-mono)',
                  color: row.bold || row.accent ? 'var(--brand)' : 'var(--text)',
                }}>{row.value}</span>
              </div>
            ))}

            {parseInt(people) > 1 && (
              <div style={{ padding: '10px 16px', borderRadius: 'var(--radius)', background: 'var(--surface-2)', border: '1px solid var(--border)', fontSize: '13px', color: 'var(--text-3)' }}>
                Total for all {people} people: <strong style={{ color: 'var(--text)' }}>{calc.total.toFixed(2)}</strong>
                {' '}(tip: {calc.tipAmt.toFixed(2)})
              </div>
            )}
          </div>
        )}
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
