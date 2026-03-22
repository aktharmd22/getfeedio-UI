import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { loanEligibility } from '@/lib/salaryCalc'

const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

const LOAN_TYPES = [
  { label: 'Home Loan', foir: 0.50, rate: 8.5, tenure: 20 },
  { label: 'Personal Loan', foir: 0.40, rate: 12, tenure: 5 },
  { label: 'Car Loan', foir: 0.55, rate: 9, tenure: 7 },
]

export default function LoanEligibilityCalculator() {
  const [loanType, setLoanType] = useState(0)
  const [salary, setSalary] = useState('80000')
  const [existingEMIs, setExistingEMIs] = useState('0')
  const [tenure, setTenure] = useState(String(LOAN_TYPES[0].tenure))
  const [rate, setRate] = useState(String(LOAN_TYPES[0].rate))
  const [result, setResult] = useState(null)

  const handleLoanType = (i) => {
    setLoanType(i)
    setRate(String(LOAN_TYPES[i].rate))
    setTenure(String(LOAN_TYPES[i].tenure))
    setResult(null)
  }

  const calculate = () => {
    const res = loanEligibility({
      monthlySalary: parseFloat(salary) || 0,
      existingEMIs: parseFloat(existingEMIs) || 0,
      tenure: parseFloat(tenure) || 20,
      rate: parseFloat(rate) || 8.5,
    })
    setResult(res)
  }

  return (
    <>
      <Helmet>
        <title>Free Loan Eligibility Calculator India — Home, Personal, Car Loan | GetFeedio</title>
        <meta name="description" content="Calculate maximum loan eligibility based on your salary. Home loan, personal loan, and car loan eligibility calculator for India. Free tool." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 720 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Loan Eligibility Calculator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Find out how much loan you can get based on your monthly salary and existing EMIs.</p>

          {/* Loan type */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
            {LOAN_TYPES.map((t, i) => (
              <button key={t.label} onClick={() => handleLoanType(i)} style={{
                background: loanType === i ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${loanType === i ? 'var(--brand)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)', padding: '10px 20px',
                color: loanType === i ? 'var(--brand)' : 'var(--text-2)',
                fontSize: 14, fontWeight: 500, cursor: 'pointer',
              }}>{t.label}</button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginBottom: 20 }}>
            {[
              { label: 'Monthly Net Salary (₹)', val: salary, set: setSalary, note: 'Your take-home monthly salary' },
              { label: 'Existing Monthly EMIs (₹)', val: existingEMIs, set: setExistingEMIs, note: 'All current loan EMIs' },
              { label: 'Loan Tenure (Years)', val: tenure, set: setTenure, note: '' },
              { label: 'Interest Rate (%)', val: rate, set: setRate, note: 'Per annum' },
            ].map(f => (
              <div key={f.label}>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{f.label}</label>
                <input type="number" value={f.val} onChange={e => f.set(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 12px', color: 'var(--text)', fontSize: 14, outline: 'none' }}
                />
                {f.note && <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>{f.note}</div>}
              </div>
            ))}
          </div>

          <button onClick={calculate} style={{ background: 'var(--brand)', border: 'none', borderRadius: 'var(--radius)', padding: '12px 28px', color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginBottom: 24 }}>
            Check Eligibility
          </button>

          {result && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ background: 'var(--brand-dim)', border: '1px solid rgba(46,126,239,0.3)', borderRadius: 'var(--radius-lg)', padding: '24px', textAlign: 'center' }}>
                <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 4 }}>Maximum Eligible Loan</div>
                <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--brand)', lineHeight: 1 }}>
                  {result.maxLoan > 0 ? fmt(result.maxLoan) : 'Not eligible'}
                </div>
                {result.maxLoan > 0 && <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 6 }}>{LOAN_TYPES[loanType].label}</div>}
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', textAlign: 'center' }}>
                <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 4 }}>Max Affordable EMI</div>
                <div style={{ fontSize: 40, fontWeight: 900, color: result.maxEMI > 0 ? 'var(--success)' : 'var(--danger)', lineHeight: 1 }}>
                  {result.maxEMI > 0 ? fmt(result.maxEMI) : '₹0'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 6 }}>per month</div>
              </div>
              {result.maxLoan <= 0 && (
                <div style={{ gridColumn: '1/-1', padding: '12px 16px', background: 'var(--danger-bg)', border: '1px solid var(--danger)', borderRadius: 'var(--radius)', color: 'var(--danger)', fontSize: 14 }}>
                  Your existing EMIs exceed the FOIR ({Math.round(LOAN_TYPES[loanType].foir * 100)}%) threshold. Reduce existing obligations or increase income to qualify.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
