import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(n))
}

export default function SipCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('sip-calculator')
  const [monthly, setMonthly] = useState('')
  const [returnRate, setReturnRate] = useState('')
  const [years, setYears] = useState('')

  const calc = useMemo(() => {
    const P = parseFloat(monthly) || 0
    const r = (parseFloat(returnRate) || 0) / 12 / 100
    const n = (parseFloat(years) || 0) * 12
    if (!P || !r || !n) return null

    const corpus = P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r)
    const invested = P * n
    const returns = corpus - invested

    // Year-by-year data for chart
    const yearly = []
    for (let y = 1; y <= Math.ceil(n / 12); y++) {
      const months = Math.min(y * 12, n)
      const value = P * ((Math.pow(1 + r, months) - 1) / r) * (1 + r)
      const inv = P * months
      yearly.push({ year: y, invested: Math.round(inv), value: Math.round(value) })
    }

    return { corpus, invested, returns, yearly }
  }, [monthly, returnRate, years])

  const handleChange = () => recordUsage()

  const maxValue = calc ? Math.max(...calc.yearly.map(y => y.value)) : 0

  return (
    <ToolWrapper slug="sip-calculator">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '480px' }}>
        <Input
          label="Monthly SIP Amount (₹)"
          type="number"
          placeholder="e.g. 5000"
          value={monthly}
          onChange={(e) => { setMonthly(e.target.value); handleChange() }}
        />
        <Input
          label="Expected Annual Return (%)"
          type="number"
          placeholder="e.g. 12"
          value={returnRate}
          onChange={(e) => { setReturnRate(e.target.value); handleChange() }}
        />
        <Input
          label="Investment Period (years)"
          type="number"
          placeholder="e.g. 10"
          value={years}
          onChange={(e) => { setYears(e.target.value); handleChange() }}
        />
      </div>

      {calc && (
        <div style={{ marginTop: '24px' }}>
          {/* Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px', marginBottom: '24px' }}>
            {[
              { label: 'Total Invested', value: `₹${fmt(calc.invested)}` },
              { label: 'Est. Returns', value: `₹${fmt(calc.returns)}`, accent: true },
              { label: 'Total Corpus', value: `₹${fmt(calc.corpus)}`, primary: true },
            ].map((c) => (
              <div key={c.label} style={{
                background: c.primary ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${c.primary ? 'rgba(46,126,239,0.3)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-lg)', padding: '16px',
              }}>
                <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '6px' }}>{c.label}</div>
                <div style={{
                  fontSize: c.primary ? '20px' : '16px', fontWeight: 700,
                  color: c.primary || c.accent ? 'var(--brand)' : 'var(--text)',
                  fontFamily: 'var(--font-mono)',
                }}>{c.value}</div>
              </div>
            ))}
          </div>

          {/* Growth chart */}
          <div style={{ marginBottom: '8px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '12px' }}>
              Year-by-year growth
            </h3>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '160px' }}>
              {calc.yearly.map((y) => (
                <div key={y.year} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', height: '100%' }}>
                  <div style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                    <div style={{
                      width: '100%',
                      height: `${(y.value / maxValue) * 100}%`,
                      background: 'linear-gradient(180deg, var(--brand) 0%, rgba(46,126,239,0.4) 100%)',
                      borderRadius: '3px 3px 0 0',
                      minHeight: '4px',
                      transition: 'height 400ms ease',
                    }} />
                  </div>
                  {calc.yearly.length <= 15 && (
                    <div style={{ fontSize: '10px', color: 'var(--text-3)', textAlign: 'center' }}>Y{y.year}</div>
                  )}
                </div>
              ))}
            </div>
            {/* X-axis labels for > 15 years */}
            {calc.yearly.length > 15 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>Year 1</span>
                <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>Year {calc.yearly.length}</span>
              </div>
            )}
          </div>

          {/* Wealth ratio */}
          <div style={{ marginTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-3)', marginBottom: '6px' }}>
              <span>Invested ({(calc.invested / calc.corpus * 100).toFixed(0)}%)</span>
              <span>Returns ({(calc.returns / calc.corpus * 100).toFixed(0)}%)</span>
            </div>
            <div style={{ height: '8px', borderRadius: '4px', overflow: 'hidden', display: 'flex', background: 'var(--border)' }}>
              <div style={{
                width: `${calc.invested / calc.corpus * 100}%`,
                background: 'var(--brand)',
                transition: 'width 400ms ease',
              }} />
              <div style={{ flex: 1, background: '#22c55e' }} />
            </div>
          </div>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
