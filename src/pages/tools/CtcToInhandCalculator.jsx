import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { ctcToInHand } from '@/lib/salaryCalc'

const fmt = (n) => '₹' + n.toLocaleString('en-IN')

export default function CtcToInhandCalculator() {
  const [ctcInput, setCtcInput] = useState('1000000')
  const [isMetro, setIsMetro] = useState(true)
  const [result, setResult] = useState(null)

  const calculate = () => {
    const ctc = parseFloat(ctcInput.replace(/,/g, ''))
    if (!ctc || ctc <= 0) return
    setResult(ctcToInHand(ctc, isMetro))
  }

  const rows = result ? [
    { label: 'Basic Salary', monthly: result.basic, annual: result.basic * 12, positive: true },
    { label: 'HRA', monthly: result.hra, annual: result.hra * 12, positive: true },
    { label: 'Special Allowance', monthly: result.specialAllowance, annual: result.specialAllowance * 12, positive: true },
    { label: '— Deductions —', header: true },
    { label: 'Employee PF (12%)', monthly: -result.employeePF, annual: -result.employeePF * 12, positive: false },
    { label: 'Professional Tax', monthly: -result.professionalTax, annual: -result.professionalTax * 12, positive: false },
    { label: 'TDS (estimated)', monthly: -result.monthlyTDS, annual: -result.annualTax, positive: false },
  ] : []

  return (
    <>
      <Helmet>
        <title>CTC to In-Hand Salary Calculator India — Take Home Pay Calculator | GetFeedio</title>
        <meta name="description" content="Calculate your monthly in-hand salary from CTC. Get PF, TDS, HRA, and professional tax breakdown for India. Free salary calculator FY 2025-26." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 760 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>CTC to In-Hand Salary Calculator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Calculate your monthly take-home salary from CTC with PF, TDS, and HRA breakdown. FY 2025-26.</p>

          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24, marginBottom: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'end', marginBottom: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Annual CTC (₹)</label>
                <input
                  type="text"
                  value={ctcInput}
                  onChange={e => setCtcInput(e.target.value)}
                  placeholder="e.g. 1200000"
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '11px 14px',
                    color: 'var(--text)', fontSize: 16, outline: 'none',
                  }}
                />
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>
                  {ctcInput && !isNaN(parseFloat(ctcInput)) ? `= ₹${(parseFloat(ctcInput) / 100000).toFixed(2)} Lakhs per year` : ''}
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>City</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[true, false].map(metro => (
                    <button key={String(metro)} onClick={() => setIsMetro(metro)} style={{
                      background: isMetro === metro ? 'var(--brand-dim)' : 'var(--surface-2)',
                      border: `1px solid ${isMetro === metro ? 'var(--brand)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius)', padding: '11px 16px',
                      color: isMetro === metro ? 'var(--brand)' : 'var(--text-2)',
                      fontSize: 13, cursor: 'pointer',
                    }}>{metro ? 'Metro' : 'Non-Metro'}</button>
                  ))}
                </div>
              </div>
            </div>
            <button onClick={calculate} style={{
              background: 'var(--brand)', border: 'none', borderRadius: 'var(--radius)',
              padding: '13px 28px', color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer',
            }}>Calculate In-Hand Salary</button>
          </div>

          {result && (
            <>
              {/* Hero */}
              <div style={{ textAlign: 'center', background: 'var(--brand-dim)', border: '1px solid rgba(46,126,239,0.3)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: 20 }}>
                <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 4 }}>Monthly In-Hand Salary</div>
                <div style={{ fontSize: 52, fontWeight: 900, color: 'var(--brand)' }}>{fmt(result.inHand)}</div>
                <div style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Annual: {fmt(result.inHand * 12)}</div>
              </div>

              {/* Breakdown table */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <thead>
                    <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                      {['Component', 'Monthly (₹)', 'Annual (₹)'].map(h => (
                        <th key={h} style={{ padding: '10px 16px', textAlign: h === 'Component' ? 'left' : 'right', fontSize: 12, color: 'var(--text-3)', fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => r.header ? (
                      <tr key={i}><td colSpan={3} style={{ padding: '8px 16px', fontSize: 11, color: 'var(--text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', background: 'var(--surface-2)', borderTop: '1px solid var(--border)' }}>{r.label}</td></tr>
                    ) : (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '11px 16px', color: 'var(--text)' }}>{r.label}</td>
                        <td style={{ padding: '11px 16px', textAlign: 'right', fontFamily: 'monospace', color: r.positive ? 'var(--success)' : 'var(--danger)', fontWeight: 500 }}>{r.positive ? '+' : ''}{fmt(Math.abs(r.monthly))}</td>
                        <td style={{ padding: '11px 16px', textAlign: 'right', fontFamily: 'monospace', color: r.positive ? 'var(--success)' : 'var(--danger)', fontWeight: 500 }}>{r.positive ? '+' : ''}{fmt(Math.abs(r.annual))}</td>
                      </tr>
                    ))}
                    <tr style={{ background: 'var(--brand-dim)', borderTop: '2px solid var(--brand)' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text)' }}>Monthly In-Hand</td>
                      <td style={{ padding: '12px 16px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 800, fontSize: 16, color: 'var(--brand)' }}>{fmt(result.inHand)}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: 'var(--brand)' }}>{fmt(result.inHand * 12)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-3)' }}>
                * Approximate estimate. Actual salary may vary based on employer structure, actual deductions, and allowances.
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
