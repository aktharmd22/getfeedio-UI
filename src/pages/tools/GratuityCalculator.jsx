import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { gratuityAmount } from '@/lib/salaryCalc'

const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

export default function GratuityCalculator() {
  const [basicSalary, setBasicSalary] = useState('30000')
  const [years, setYears] = useState('5')
  const [result, setResult] = useState(null)

  const calculate = () => {
    const basic = parseFloat(basicSalary) || 0
    const yos = parseFloat(years) || 0
    setResult({ amount: gratuityAmount(basic, yos), basic, yos })
  }

  return (
    <>
      <Helmet>
        <title>Free Gratuity Calculator India — Gratuity Amount Calculator | GetFeedio</title>
        <meta name="description" content="Calculate gratuity amount based on last drawn basic salary and years of service. Free gratuity calculator as per Gratuity Act India." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 640 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Gratuity Calculator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Calculate your gratuity amount as per the Payment of Gratuity Act, India. Requires minimum 5 years of service.</p>

          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24, marginBottom: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Last Basic Salary (₹/month)</label>
                <input type="number" value={basicSalary} onChange={e => setBasicSalary(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '11px 14px', color: 'var(--text)', fontSize: 15, outline: 'none' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Years of Service</label>
                <input type="number" value={years} onChange={e => setYears(e.target.value)} min="0" max="50"
                  style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '11px 14px', color: 'var(--text)', fontSize: 15, outline: 'none' }}
                />
              </div>
            </div>
            <button onClick={calculate} style={{ background: 'var(--brand)', border: 'none', borderRadius: 'var(--radius)', padding: '12px 28px', color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
              Calculate Gratuity
            </button>
          </div>

          {result !== null && (
            <div style={{ textAlign: 'center', background: result.yos < 5 ? 'var(--danger-bg)' : 'var(--brand-dim)', border: `1px solid ${result.yos < 5 ? 'var(--danger)' : 'rgba(46,126,239,0.3)'}`, borderRadius: 'var(--radius-lg)', padding: 32 }}>
              {result.yos < 5 ? (
                <>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>⚠️</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--danger)' }}>Minimum 5 years required</div>
                  <div style={{ fontSize: 14, color: 'var(--text-3)', marginTop: 8 }}>You have {result.yos} year{result.yos !== 1 ? 's' : ''} of service. Gratuity is applicable after 5 continuous years.</div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 8 }}>Your Gratuity Amount</div>
                  <div style={{ fontSize: 56, fontWeight: 900, color: 'var(--brand)', lineHeight: 1, marginBottom: 8 }}>{fmt(result.amount)}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-2)' }}>
                    Formula: ₹{result.basic.toLocaleString('en-IN')} × 15 × {result.yos} ÷ 26
                  </div>
                </>
              )}
            </div>
          )}

          <div style={{ marginTop: 20, padding: '14px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', fontSize: 13, color: 'var(--text-3)', lineHeight: 1.6 }}>
            <strong>Formula:</strong> Gratuity = (Last Basic Salary × 15 × Years of Service) ÷ 26<br />
            Gratuity up to ₹20 lakhs is tax-exempt. The maximum tax-exempt gratuity is ₹20,00,000.
          </div>
        </div>
      </div>
    </>
  )
}
