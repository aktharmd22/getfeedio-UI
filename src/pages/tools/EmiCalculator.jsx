import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n)
}

export default function EmiCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('emi-calculator')
  const [principal, setPrincipal] = useState('')
  const [rate, setRate] = useState('')
  const [tenure, setTenure] = useState('')
  const [tenureType, setTenureType] = useState('years')
  const [showSchedule, setShowSchedule] = useState(false)

  const calc = useMemo(() => {
    const P = parseFloat(principal) || 0
    const annualRate = parseFloat(rate) || 0
    const months = tenureType === 'years'
      ? (parseFloat(tenure) || 0) * 12
      : parseInt(tenure) || 0

    if (!P || !annualRate || !months) return null

    const r = annualRate / 12 / 100
    const emi = (P * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
    const totalPayment = emi * months
    const totalInterest = totalPayment - P

    // Build amortisation schedule (first 24 rows + last row for large loans)
    const schedule = []
    let balance = P
    for (let i = 1; i <= months; i++) {
      const interestPart = balance * r
      const principalPart = emi - interestPart
      balance = Math.max(0, balance - principalPart)
      schedule.push({
        month: i,
        emi: emi.toFixed(2),
        principal: principalPart.toFixed(2),
        interest: interestPart.toFixed(2),
        balance: balance.toFixed(2),
      })
    }

    return { emi, totalPayment, totalInterest, months, schedule }
  }, [principal, rate, tenure, tenureType])

  const handleChange = () => { recordUsage() }

  const principalPct = calc ? ((calc.totalPayment - calc.totalInterest) / calc.totalPayment * 100).toFixed(1) : 0
  const interestPct = calc ? (100 - parseFloat(principalPct)).toFixed(1) : 0

  return (
    <ToolWrapper slug="emi-calculator">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '520px' }}>
        <Input
          label="Loan Amount (₹)"
          type="number"
          placeholder="e.g. 1000000"
          value={principal}
          onChange={(e) => { setPrincipal(e.target.value); handleChange() }}
        />
        <Input
          label="Annual Interest Rate (%)"
          type="number"
          placeholder="e.g. 8.5"
          value={rate}
          onChange={(e) => { setRate(e.target.value); handleChange() }}
        />
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <Input
              label={`Tenure (${tenureType})`}
              type="number"
              placeholder={tenureType === 'years' ? 'e.g. 20' : 'e.g. 240'}
              value={tenure}
              onChange={(e) => { setTenure(e.target.value); handleChange() }}
            />
          </div>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '1px' }}>
            {['years', 'months'].map((t) => (
              <button key={t} onClick={() => setTenureType(t)} style={{
                padding: '10px 14px', borderRadius: 'var(--radius)',
                border: `1px solid ${tenureType === t ? 'var(--brand)' : 'var(--border)'}`,
                background: tenureType === t ? 'var(--brand-dim)' : 'transparent',
                color: tenureType === t ? 'var(--brand)' : 'var(--text-2)',
                fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                transition: 'all 150ms ease', textTransform: 'capitalize',
              }}>{t}</button>
            ))}
          </div>
        </div>
      </div>

      {calc && (
        <div style={{ marginTop: '24px' }}>
          {/* Summary cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
            {[
              { label: 'Monthly EMI', value: `₹${fmt(calc.emi)}`, primary: true },
              { label: 'Total Interest', value: `₹${fmt(calc.totalInterest)}`, accent: true },
              { label: 'Total Payment', value: `₹${fmt(calc.totalPayment)}` },
              { label: 'Loan Tenure', value: `${calc.months} months` },
            ].map((c) => (
              <div key={c.label} style={{
                background: c.primary ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${c.primary ? 'rgba(46,126,239,0.3)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-lg)', padding: '16px',
              }}>
                <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '6px' }}>{c.label}</div>
                <div style={{
                  fontSize: c.primary ? '22px' : '16px', fontWeight: 700,
                  color: c.primary || c.accent ? 'var(--brand)' : 'var(--text)',
                  fontFamily: 'var(--font-mono)',
                }}>{c.value}</div>
              </div>
            ))}
          </div>

          {/* Breakdown bar */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-3)', marginBottom: '6px' }}>
              <span>Principal {principalPct}%</span>
              <span>Interest {interestPct}%</span>
            </div>
            <div style={{ height: '8px', borderRadius: '4px', overflow: 'hidden', background: 'var(--border)', display: 'flex' }}>
              <div style={{ width: `${principalPct}%`, background: 'var(--brand)', transition: 'width 400ms ease' }} />
              <div style={{ flex: 1, background: '#f59e0b' }} />
            </div>
            <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '12px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-3)' }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--brand)', display: 'inline-block' }} /> Principal
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-3)' }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#f59e0b', display: 'inline-block' }} /> Interest
              </span>
            </div>
          </div>

          {/* Amortisation toggle */}
          <button onClick={() => setShowSchedule((v) => !v)} style={{
            padding: '8px 16px', borderRadius: 'var(--radius)',
            border: '1px solid var(--border)', background: 'transparent',
            color: 'var(--brand)', fontSize: '13px', fontWeight: 500, cursor: 'pointer',
            marginBottom: '16px',
          }}>
            {showSchedule ? 'Hide' : 'Show'} amortisation schedule ({calc.months} months)
          </button>

          {showSchedule && (
            <div style={{ overflowX: 'auto', maxHeight: '400px', overflowY: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead style={{ position: 'sticky', top: 0, background: 'var(--surface)' }}>
                  <tr>
                    {['Month', 'EMI', 'Principal', 'Interest', 'Balance'].map((h) => (
                      <th key={h} style={{
                        textAlign: 'right', padding: '9px 12px',
                        borderBottom: '1px solid var(--border)',
                        fontSize: '12px', fontWeight: 600, color: 'var(--text-3)',
                        textTransform: 'uppercase', letterSpacing: '0.04em',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {calc.schedule.map((row, i) => (
                    <tr key={row.month} style={{ background: i % 2 === 0 ? 'var(--surface-2)' : 'transparent' }}>
                      <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--text-3)' }}>{row.month}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>₹{fmt(row.emi)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--brand)', fontFamily: 'var(--font-mono)' }}>₹{fmt(row.principal)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', color: '#f59e0b', fontFamily: 'var(--font-mono)' }}>₹{fmt(row.interest)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}>₹{fmt(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
