import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { ppfMaturity } from '@/lib/salaryCalc'

const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

export default function PpfCalculator() {
  const [yearly, setYearly] = useState('150000')
  const [rate, setRate] = useState('7.1')
  const [years, setYears] = useState('15')
  const [result, setResult] = useState(null)
  const [yearlyData, setYearlyData] = useState([])

  const calculate = () => {
    const Y = parseFloat(yearly) || 0
    const R = parseFloat(rate) || 7.1
    const T = parseInt(years) || 15
    const r = R / 100
    const res = ppfMaturity({ yearlyInvestment: Y, years: T, rate: R })
    setResult(res)

    let corpus = 0
    const data = []
    for (let y = 1; y <= T; y++) {
      const opening = corpus
      const interest = (opening + Y) * r
      corpus = opening + Y + interest
      data.push({ year: y, opening: Math.round(opening), investment: Y, interest: Math.round(interest), closing: Math.round(corpus) })
    }
    setYearlyData(data)
  }

  const pct = result ? Math.round((result.totalInterest / result.corpus) * 100) : 0

  return (
    <>
      <Helmet>
        <title>Free PPF Calculator — Public Provident Fund Maturity Calculator | GetFeedio</title>
        <meta name="description" content="Calculate PPF maturity amount, total interest, and year-by-year growth. Current rate 7.1%. Free PPF calculator for India." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 760 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>PPF Calculator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Calculate your Public Provident Fund maturity amount with year-by-year growth.</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
            {[
              { label: 'Yearly Investment (₹)', val: yearly, set: setYearly, placeholder: '150000', note: 'Min ₹500 / Max ₹1,50,000' },
              { label: 'Interest Rate (%)', val: rate, set: setRate, placeholder: '7.1', note: 'Current rate: 7.1% p.a.' },
              { label: 'Tenure (Years)', val: years, set: setYears, placeholder: '15', note: 'Min 15 years (extendable)' },
            ].map(f => (
              <div key={f.label}>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{f.label}</label>
                <input type="number" value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.placeholder}
                  style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 12px', color: 'var(--text)', fontSize: 14, outline: 'none' }}
                />
                <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>{f.note}</div>
              </div>
            ))}
          </div>

          <button onClick={calculate} style={{ background: 'var(--brand)', border: 'none', borderRadius: 'var(--radius)', padding: '12px 28px', color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginBottom: 24 }}>
            Calculate PPF Returns
          </button>

          {result && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
                {[
                  { label: 'Maturity Amount', value: fmt(result.corpus), color: 'var(--brand)', big: true },
                  { label: 'Total Invested', value: fmt(result.totalInvested), color: 'var(--text)' },
                  { label: 'Interest Earned', value: fmt(result.totalInterest), color: 'var(--success)' },
                ].map(c => (
                  <div key={c.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '18px 16px', textAlign: 'center' }}>
                    <div style={{ fontSize: c.big ? 28 : 22, fontWeight: 800, color: c.color }}>{c.value}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>{c.label}</div>
                  </div>
                ))}
              </div>

              {/* Interest bar */}
              <div style={{ marginBottom: 24, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>
                  <span>Invested ({100 - pct}%)</span><span>Interest ({pct}%)</span>
                </div>
                <div style={{ height: 12, background: 'var(--surface-2)', borderRadius: 6, overflow: 'hidden', display: 'flex' }}>
                  <div style={{ width: `${100 - pct}%`, background: 'var(--brand)', borderRadius: '6px 0 0 6px' }} />
                  <div style={{ flex: 1, background: 'var(--success)', borderRadius: '0 6px 6px 0' }} />
                </div>
              </div>

              {/* Year table */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto', maxHeight: 320, overflowY: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead style={{ position: 'sticky', top: 0 }}>
                      <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                        {['Year', 'Opening', 'Investment', 'Interest', 'Closing Balance'].map(h => (
                          <th key={h} style={{ padding: '9px 12px', textAlign: h === 'Year' ? 'left' : 'right', fontSize: 11, color: 'var(--text-3)', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {yearlyData.map(row => (
                        <tr key={row.year} style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '8px 12px', color: 'var(--text)', fontWeight: 600 }}>{row.year}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--text-2)', fontFamily: 'monospace' }}>{fmt(row.opening)}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--brand)', fontFamily: 'monospace' }}>{fmt(row.investment)}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--success)', fontFamily: 'monospace' }}>{fmt(row.interest)}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--text)', fontFamily: 'monospace', fontWeight: 600 }}>{fmt(row.closing)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
