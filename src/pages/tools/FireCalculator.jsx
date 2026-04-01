import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useToolUsage } from '@/hooks/useToolUsage'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { Flame, TrendingUp, Calendar, IndianRupee } from 'lucide-react'

function fmtINR(n) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)}Cr`
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`
  return `₹${new Intl.NumberFormat('en-IN').format(Math.round(n))}`
}

function SliderInput({ label, value, onChange, min, max, step = 1, prefix = '', suffix = '', formatDisplay }) {
  const display = formatDisplay ? formatDisplay(value) : `${prefix}${new Intl.NumberFormat('en-IN').format(value)}${suffix}`
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>{label}</label>
        <span style={{
          fontSize: '13px', fontWeight: 700, color: 'var(--brand)',
          fontFamily: 'var(--font-mono)',
          background: 'var(--brand-dim)', padding: '2px 8px', borderRadius: 'var(--radius)',
        }}>{display}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ flex: 1, accentColor: 'var(--brand)', cursor: 'pointer', height: '4px' }}
        />
        <input
          type="number" min={min} max={max} step={step} value={value}
          onChange={(e) => {
            const v = Number(e.target.value)
            if (v >= min && v <= max) onChange(v)
          }}
          style={{
            width: '80px', padding: '4px 8px', fontSize: '13px',
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', color: 'var(--text)', textAlign: 'right',
          }}
        />
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: '12px',
    }}>
      <div style={{ color: 'var(--text-2)', marginBottom: '6px', fontWeight: 600 }}>Age {label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color, marginBottom: '2px' }}>
          {p.name}: {fmtINR(p.value)}
        </div>
      ))}
    </div>
  )
}

export default function FireCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('fire-calculator')

  const [currentAge, setCurrentAge] = useState(28)
  const [monthlyExpenses, setMonthlyExpenses] = useState(40000)
  const [currentSavings, setCurrentSavings] = useState(500000)
  const [monthlyInvestment, setMonthlyInvestment] = useState(20000)
  const [returnRate, setReturnRate] = useState(12)
  const [inflationRate, setInflationRate] = useState(6)

  const result = useMemo(() => {
    recordUsage()
    const annualExpenses = monthlyExpenses * 12
    const fireNumber = annualExpenses * 25
    const monthlyReturn = returnRate / 100 / 12
    const monthlyInflation = inflationRate / 100 / 12

    let savings = currentSavings
    let months = 0
    const maxMonths = 60 * 12 // cap at 60 years
    const chartData = []

    // Snapshot at current age
    chartData.push({
      age: currentAge,
      savings: Math.round(savings),
      fireTarget: Math.round(fireNumber),
    })

    let fireReached = false
    let yearsToFire = null

    while (months < maxMonths) {
      savings = savings * (1 + monthlyReturn) + monthlyInvestment
      months++
      if (months % 12 === 0) {
        const age = currentAge + months / 12
        const inflatedFireNumber = fireNumber * Math.pow(1 + inflationRate / 100, months / 12)
        chartData.push({
          age,
          savings: Math.round(savings),
          fireTarget: Math.round(inflatedFireNumber),
        })
        if (!fireReached && savings >= inflatedFireNumber) {
          fireReached = true
          yearsToFire = months / 12
        }
      }
    }

    const retirementAge = yearsToFire !== null ? currentAge + yearsToFire : null
    const inflatedFireNumber = fireNumber * Math.pow(1 + inflationRate / 100, (yearsToFire || 30))
    const monthlyPassiveIncome = inflatedFireNumber * 0.04 / 12

    return {
      fireNumber,
      yearsToFire,
      retirementAge,
      monthlyPassiveIncome,
      chartData: chartData.slice(0, yearsToFire ? yearsToFire + 2 : chartData.length),
      fireReached,
    }
  }, [currentAge, monthlyExpenses, currentSavings, monthlyInvestment, returnRate, inflationRate])

  const stats = [
    {
      icon: <Flame size={18} />,
      label: 'FIRE Number',
      value: fmtINR(result.fireNumber),
      sub: 'Annual expenses × 25',
      accent: true,
    },
    {
      icon: <Calendar size={18} />,
      label: 'Years to FIRE',
      value: result.yearsToFire ? `${Math.round(result.yearsToFire)} yrs` : '> 60 yrs',
      sub: result.fireReached ? 'You can retire!' : 'Increase investment',
    },
    {
      icon: <TrendingUp size={18} />,
      label: 'Retirement Age',
      value: result.retirementAge ? `${Math.round(result.retirementAge)}` : 'N/A',
      sub: 'Based on current plan',
    },
    {
      icon: <IndianRupee size={18} />,
      label: 'Monthly Passive Income',
      value: fmtINR(result.monthlyPassiveIncome),
      sub: '4% safe withdrawal rule',
      primary: true,
    },
  ]

  return (
    <ToolWrapper slug="fire-calculator" name="FIRE Calculator" description="Calculate how many years until financial independence using the 4% safe withdrawal rule.">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

        {/* Inputs */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '20px',
          display: 'flex', flexDirection: 'column', gap: '20px',
        }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Your Financial Inputs
          </h3>
          <SliderInput
            label="Current Age"
            value={currentAge} onChange={setCurrentAge}
            min={20} max={70} suffix=" yrs"
            formatDisplay={(v) => `${v} yrs`}
          />
          <SliderInput
            label="Monthly Expenses"
            value={monthlyExpenses} onChange={setMonthlyExpenses}
            min={1000} max={200000} step={1000}
            formatDisplay={fmtINR}
          />
          <SliderInput
            label="Current Savings"
            value={currentSavings} onChange={setCurrentSavings}
            min={0} max={5000000} step={50000}
            formatDisplay={fmtINR}
          />
          <SliderInput
            label="Monthly Investment"
            value={monthlyInvestment} onChange={setMonthlyInvestment}
            min={500} max={100000} step={500}
            formatDisplay={fmtINR}
          />
          <SliderInput
            label="Expected Annual Return"
            value={returnRate} onChange={setReturnRate}
            min={1} max={20} suffix="%"
            formatDisplay={(v) => `${v}%`}
          />
          <SliderInput
            label="Inflation Rate"
            value={inflationRate} onChange={setInflationRate}
            min={1} max={10} suffix="%"
            formatDisplay={(v) => `${v}%`}
          />
        </div>

        {/* Result Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
          {stats.map((s) => (
            <div key={s.label} style={{
              background: s.primary ? 'var(--brand-dim)' : 'var(--surface)',
              border: `1px solid ${s.primary ? 'rgba(46,126,239,0.35)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-lg)', padding: '16px',
              display: 'flex', flexDirection: 'column', gap: '8px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: s.accent || s.primary ? 'var(--brand)' : 'var(--text-3)' }}>
                {s.icon}
                <span style={{ fontSize: '12px', fontWeight: 500 }}>{s.label}</span>
              </div>
              <div style={{
                fontSize: '22px', fontWeight: 800,
                color: s.accent || s.primary ? 'var(--brand)' : 'var(--text)',
                fontFamily: 'var(--font-mono)', lineHeight: 1.1,
              }}>{s.value}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '20px',
        }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: 600, color: 'var(--text-2)' }}>
            Savings Growth vs FIRE Target
          </h3>
          <div style={{ height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={result.chartData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="age"
                  tick={{ fontSize: 11, fill: 'var(--text-3)' }}
                  label={{ value: 'Age', position: 'insideBottom', offset: -2, fontSize: 11, fill: 'var(--text-3)' }}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: 'var(--text-3)' }}
                  tickFormatter={(v) => v >= 10000000 ? `${(v / 10000000).toFixed(0)}Cr` : v >= 100000 ? `${(v / 100000).toFixed(0)}L` : v}
                  width={48}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', color: 'var(--text-2)' }} />
                <Line
                  type="monotone" dataKey="savings" name="Your Savings"
                  stroke="var(--brand)" strokeWidth={2.5} dot={false}
                  activeDot={{ r: 4, fill: 'var(--brand)' }}
                />
                <Line
                  type="monotone" dataKey="fireTarget" name="FIRE Target"
                  stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" dot={false}
                  activeDot={{ r: 4, fill: '#f59e0b' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {result.yearsToFire && (
            <div style={{
              marginTop: '12px', padding: '10px 14px',
              background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.25)',
              borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              <Flame size={16} color="#22c55e" />
              <span style={{ fontSize: '13px', color: '#22c55e', fontWeight: 500 }}>
                Your savings line crosses the FIRE target at age {Math.round(result.retirementAge)} — in {Math.round(result.yearsToFire)} years.
              </span>
            </div>
          )}
          {!result.yearsToFire && (
            <div style={{
              marginTop: '12px', padding: '10px 14px',
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              <TrendingUp size={16} color="#ef4444" />
              <span style={{ fontSize: '13px', color: '#ef4444', fontWeight: 500 }}>
                At current rate, FIRE target not reached in 60 years. Try increasing your monthly investment.
              </span>
            </div>
          )}
        </div>

      </div>
      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
