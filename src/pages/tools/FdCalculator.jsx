import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n)
}

const FREQ_OPTIONS = [
  { value: 1, label: 'Annually' },
  { value: 2, label: 'Half-yearly' },
  { value: 4, label: 'Quarterly' },
  { value: 12, label: 'Monthly' },
]

export default function FdCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('fd-calculator')
  const [principal, setPrincipal] = useState('')
  const [rate, setRate] = useState('')
  const [tenureYears, setTenureYears] = useState('')
  const [tenureMonths, setTenureMonths] = useState('')
  const [freq, setFreq] = useState(4) // quarterly by default

  const calc = useMemo(() => {
    const P = parseFloat(principal) || 0
    const r = parseFloat(rate) || 0
    const years = parseFloat(tenureYears) || 0
    const months = parseFloat(tenureMonths) || 0
    const totalYears = years + months / 12

    if (!P || !r || !totalYears) return null

    // A = P * (1 + r/n)^(n*t)
    const n = freq
    const maturity = P * Math.pow(1 + r / 100 / n, n * totalYears)
    const interest = maturity - P

    // Compare all compounding frequencies
    const comparison = FREQ_OPTIONS.map((f) => {
      const mat = P * Math.pow(1 + r / 100 / f.value, f.value * totalYears)
      return { label: f.label, maturity: mat, interest: mat - P }
    })

    return { maturity, interest, comparison, totalYears }
  }, [principal, rate, tenureYears, tenureMonths, freq])

  const handleChange = () => recordUsage()

  return (
    <ToolWrapper slug="fd-calculator">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        {/* Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input
            label="Principal Amount (₹)"
            type="number"
            placeholder="e.g. 100000"
            value={principal}
            onChange={(e) => { setPrincipal(e.target.value); handleChange() }}
          />
          <Input
            label="Annual Interest Rate (%)"
            type="number"
            placeholder="e.g. 7.5"
            value={rate}
            onChange={(e) => { setRate(e.target.value); handleChange() }}
          />

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <Input
                label="Years"
                type="number"
                placeholder="e.g. 2"
                value={tenureYears}
                onChange={(e) => { setTenureYears(e.target.value); handleChange() }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <Input
                label="Months"
                type="number"
                placeholder="0–11"
                value={tenureMonths}
                onChange={(e) => { setTenureMonths(Math.min(11, parseInt(e.target.value) || 0).toString()); handleChange() }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>
              Compounding Frequency
            </label>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {FREQ_OPTIONS.map((f) => (
                <button key={f.value} onClick={() => setFreq(f.value)} style={{
                  padding: '7px 13px', borderRadius: 'var(--radius)',
                  border: `1px solid ${freq === f.value ? 'var(--brand)' : 'var(--border)'}`,
                  background: freq === f.value ? 'var(--brand-dim)' : 'transparent',
                  color: freq === f.value ? 'var(--brand)' : 'var(--text-2)',
                  fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}>{f.label}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        {calc && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Main result */}
            <div style={{
              background: 'var(--brand-dim)', border: '1px solid rgba(46,126,239,0.3)',
              borderRadius: 'var(--radius-lg)', padding: '20px',
            }}>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '6px' }}>Maturity Amount</div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--brand)', fontFamily: 'var(--font-mono)' }}>
                ₹{fmt(calc.maturity)}
              </div>
              <div style={{ display: 'flex', gap: '20px', marginTop: '12px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>Principal</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>₹{fmt(principal)}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>Interest Earned</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#22c55e', fontFamily: 'var(--font-mono)' }}>₹{fmt(calc.interest)}</div>
                </div>
              </div>
            </div>

            {/* Interest bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-3)', marginBottom: '6px' }}>
                <span>Principal ({(parseFloat(principal) / calc.maturity * 100).toFixed(1)}%)</span>
                <span>Interest ({(calc.interest / calc.maturity * 100).toFixed(1)}%)</span>
              </div>
              <div style={{ height: '8px', borderRadius: '4px', overflow: 'hidden', display: 'flex', background: 'var(--border)' }}>
                <div style={{
                  width: `${parseFloat(principal) / calc.maturity * 100}%`,
                  background: 'var(--brand)', transition: 'width 400ms ease',
                }} />
                <div style={{ flex: 1, background: '#22c55e' }} />
              </div>
            </div>

            {/* Frequency comparison */}
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '10px' }}>
                Compounding frequency comparison
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {calc.comparison.map((c, i) => {
                  const isSelected = FREQ_OPTIONS[i].value === freq
                  return (
                    <div key={c.label} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '9px 14px', borderRadius: 'var(--radius)',
                      background: isSelected ? 'var(--brand-dim)' : 'var(--surface-2)',
                      border: `1px solid ${isSelected ? 'rgba(46,126,239,0.3)' : 'var(--border)'}`,
                    }}>
                      <span style={{ fontSize: '13px', color: isSelected ? 'var(--brand)' : 'var(--text-2)', fontWeight: isSelected ? 600 : 400 }}>
                        {c.label}
                      </span>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '14px', fontFamily: 'var(--font-mono)', fontWeight: 600, color: isSelected ? 'var(--brand)' : 'var(--text)' }}>
                          ₹{fmt(c.maturity)}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>+₹{fmt(c.interest)}</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
