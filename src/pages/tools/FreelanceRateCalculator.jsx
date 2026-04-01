import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useToolUsage } from '@/hooks/useToolUsage'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { DollarSign, Clock, Calendar, TrendingUp } from 'lucide-react'

const CURRENCIES = [
  { symbol: '₹', code: 'INR', locale: 'en-IN' },
  { symbol: '$', code: 'USD', locale: 'en-US' },
  { symbol: '£', code: 'GBP', locale: 'en-GB' },
  { symbol: '€', code: 'EUR', locale: 'de-DE' },
]

function fmt(n, symbol) {
  if (!n || isNaN(n)) return `${symbol}0`
  if (Math.abs(n) >= 10000000 && symbol === '₹') return `${symbol}${(n / 10000000).toFixed(2)}Cr`
  if (Math.abs(n) >= 100000 && symbol === '₹') return `${symbol}${(n / 100000).toFixed(2)}L`
  return `${symbol}${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(n))}`
}

function NumberInput({ label, value, onChange, prefix, suffix, placeholder, min = 0 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>{label}</label>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {prefix && (
          <span style={{
            position: 'absolute', left: '10px', fontSize: '14px', color: 'var(--text-3)', userSelect: 'none',
          }}>{prefix}</span>
        )}
        <input
          type="number" min={min} placeholder={placeholder} value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: '100%', padding: `9px ${suffix ? '36px' : '12px'} 9px ${prefix ? '28px' : '12px'}`,
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', fontSize: '14px', color: 'var(--text)',
            outline: 'none', boxSizing: 'border-box',
          }}
        />
        {suffix && (
          <span style={{
            position: 'absolute', right: '10px', fontSize: '13px', color: 'var(--text-3)', userSelect: 'none',
          }}>{suffix}</span>
        )}
      </div>
    </div>
  )
}

function ResultRow({ label, value, highlight }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '11px 16px',
      background: highlight ? 'var(--brand-dim)' : 'var(--surface-2)',
      border: `1px solid ${highlight ? 'rgba(46,126,239,0.35)' : 'var(--border)'}`,
      borderRadius: 'var(--radius)',
    }}>
      <span style={{ fontSize: '13px', color: 'var(--text-2)' }}>{label}</span>
      <span style={{
        fontSize: highlight ? '18px' : '15px',
        fontWeight: highlight ? 800 : 600,
        color: highlight ? 'var(--brand)' : 'var(--text)',
        fontFamily: 'var(--font-mono)',
      }}>{value}</span>
    </div>
  )
}

export default function FreelanceRateCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('freelance-rate-calculator')

  const [currencyIdx, setCurrencyIdx] = useState(0)
  const [annualIncome, setAnnualIncome] = useState('1200000')
  const [billableHours, setBillableHours] = useState('25')
  const [workWeeks, setWorkWeeks] = useState('48')
  const [overhead, setOverhead] = useState('20')
  const [monthlyExpenses, setMonthlyExpenses] = useState('50000')
  const [taxRate, setTaxRate] = useState('30')

  const currency = CURRENCIES[currencyIdx]

  const calc = useMemo(() => {
    recordUsage()
    const income = parseFloat(annualIncome) || 0
    const hours = parseFloat(billableHours) || 0
    const weeks = parseFloat(workWeeks) || 48
    const oh = parseFloat(overhead) || 0
    const expenses = parseFloat(monthlyExpenses) || 0
    const tax = parseFloat(taxRate) || 0

    if (!income || !hours || !weeks) return null

    const totalBillableHours = hours * weeks
    const annualExpenses = expenses * 12
    const grossNeeded = (income + annualExpenses) / (1 - oh / 100) / (1 - tax / 100)

    const hourlyRate = grossNeeded / totalBillableHours
    const dailyRate = hourlyRate * 8
    const weeklyRate = hourlyRate * hours
    const annualGross = grossNeeded

    const utilisation = [60, 70, 80, 90].map((pct) => ({
      pct,
      hourly: hourlyRate / (pct / 100),
      daily: dailyRate / (pct / 100),
    }))

    return { hourlyRate, dailyRate, weeklyRate, annualGross, utilisation, totalBillableHours }
  }, [annualIncome, billableHours, workWeeks, overhead, monthlyExpenses, taxRate])

  return (
    <ToolWrapper slug="freelance-rate-calculator" name="Freelance Rate Calculator" description="Calculate your minimum hourly, daily and monthly freelance rate based on income goals.">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

        {/* Currency Selector */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {CURRENCIES.map((c, i) => (
            <button key={c.code} onClick={() => setCurrencyIdx(i)} style={{
              padding: '7px 16px', borderRadius: 'var(--radius)',
              border: `1px solid ${currencyIdx === i ? 'var(--brand)' : 'var(--border)'}`,
              background: currencyIdx === i ? 'var(--brand-dim)' : 'transparent',
              color: currencyIdx === i ? 'var(--brand)' : 'var(--text-2)',
              fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              transition: 'all 150ms ease',
            }}>
              {c.symbol} {c.code}
            </button>
          ))}
        </div>

        {/* Inputs Grid */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '20px',
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px',
        }}>
          <NumberInput
            label="Desired Annual Income"
            value={annualIncome} onChange={setAnnualIncome}
            prefix={currency.symbol} placeholder="1200000"
          />
          <NumberInput
            label="Billable Hours / Week"
            value={billableHours} onChange={setBillableHours}
            suffix="hrs" placeholder="25" min={1}
          />
          <NumberInput
            label="Work Weeks / Year"
            value={workWeeks} onChange={setWorkWeeks}
            suffix="wks" placeholder="48" min={1}
          />
          <NumberInput
            label="Overhead (tools, software)"
            value={overhead} onChange={setOverhead}
            suffix="%" placeholder="20"
          />
          <NumberInput
            label="Monthly Personal Expenses"
            value={monthlyExpenses} onChange={setMonthlyExpenses}
            prefix={currency.symbol} placeholder="50000"
          />
          <NumberInput
            label="Tax Rate"
            value={taxRate} onChange={setTaxRate}
            suffix="%" placeholder="30"
          />
        </div>

        {calc && (
          <>
            {/* Summary Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' }}>
              {[
                { icon: <Clock size={16} />, label: 'Hourly Rate', value: fmt(calc.hourlyRate, currency.symbol) },
                { icon: <DollarSign size={16} />, label: 'Daily Rate (8hr)', value: fmt(calc.dailyRate, currency.symbol) },
                { icon: <Calendar size={16} />, label: 'Weekly Rate', value: fmt(calc.weeklyRate, currency.symbol) },
                { icon: <TrendingUp size={16} />, label: 'Annual Gross Needed', value: fmt(calc.annualGross, currency.symbol), primary: true },
              ].map((s) => (
                <div key={s.label} style={{
                  background: s.primary ? 'var(--brand-dim)' : 'var(--surface)',
                  border: `1px solid ${s.primary ? 'rgba(46,126,239,0.35)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-lg)', padding: '16px',
                  display: 'flex', flexDirection: 'column', gap: '8px',
                }}>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', color: s.primary ? 'var(--brand)' : 'var(--text-3)' }}>
                    {s.icon}
                    <span style={{ fontSize: '12px', fontWeight: 500 }}>{s.label}</span>
                  </div>
                  <div style={{
                    fontSize: s.primary ? '20px' : '18px', fontWeight: 800,
                    color: s.primary ? 'var(--brand)' : 'var(--text)',
                    fontFamily: 'var(--font-mono)', lineHeight: 1.1,
                  }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Primary Rates Table */}
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '20px',
              display: 'flex', flexDirection: 'column', gap: '8px',
            }}>
              <h3 style={{ margin: '0 0 4px', fontSize: '14px', fontWeight: 600, color: 'var(--text-2)' }}>
                Minimum Rates at 100% Utilisation
              </h3>
              <ResultRow label="Hourly Rate" value={fmt(calc.hourlyRate, currency.symbol)} />
              <ResultRow label="Daily Rate (8 hrs)" value={fmt(calc.dailyRate, currency.symbol)} />
              <ResultRow label="Weekly Rate" value={fmt(calc.weeklyRate, currency.symbol)} />
              <ResultRow label="Annual Gross Needed" value={fmt(calc.annualGross, currency.symbol)} highlight />
            </div>

            {/* Utilisation Table */}
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', overflow: 'hidden',
            }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--text-2)' }}>
                  Rate Adjustment by Booking Rate
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--text-3)' }}>
                  If you're not fully booked, charge more to hit the same annual goal
                </p>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: 'var(--surface-2)' }}>
                      {['Booking %', 'Hourly Rate', 'Daily Rate (8hr)'].map((h) => (
                        <th key={h} style={{
                          padding: '10px 16px', textAlign: 'left',
                          color: 'var(--text-3)', fontWeight: 600, fontSize: '12px',
                          borderBottom: '1px solid var(--border)',
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {calc.utilisation.map((row, i) => (
                      <tr key={row.pct} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--surface-2)' }}>
                        <td style={{ padding: '10px 16px', color: 'var(--text)', fontWeight: 600 }}>
                          <span style={{
                            background: 'var(--brand-dim)', color: 'var(--brand)',
                            padding: '2px 8px', borderRadius: 'var(--radius)',
                            fontSize: '12px', fontWeight: 700,
                          }}>{row.pct}%</span>
                        </td>
                        <td style={{ padding: '10px 16px', color: 'var(--text)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                          {fmt(row.hourly, currency.symbol)}
                        </td>
                        <td style={{ padding: '10px 16px', color: 'var(--text)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                          {fmt(row.daily, currency.symbol)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tip */}
            <div style={{
              padding: '12px 16px',
              background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
              borderRadius: 'var(--radius)', fontSize: '13px', color: 'var(--text-2)',
            }}>
              <strong style={{ color: '#f59e0b' }}>Pro tip:</strong> These are minimum rates to hit your goal. Add a 15-20% buffer to account for slow months, unpaid admin time, and client negotiations.
            </div>
          </>
        )}
      </div>
      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
