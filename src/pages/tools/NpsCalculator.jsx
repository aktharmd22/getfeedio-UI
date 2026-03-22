import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'

const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

function npsCorpus({ monthly, years, expectedReturn = 10, annuityRate = 6 }) {
  const r = expectedReturn / 1200
  const n = years * 12
  const corpus = monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r)
  const lumpSum = corpus * 0.60
  const annuityCorpus = corpus * 0.40
  const monthlyPension = (annuityCorpus * annuityRate / 100) / 12
  return {
    corpus: Math.round(corpus),
    lumpSum: Math.round(lumpSum),
    annuityCorpus: Math.round(annuityCorpus),
    monthlyPension: Math.round(monthlyPension),
    totalInvested: Math.round(monthly * 12 * years),
  }
}

export default function NpsCalculator() {
  const [monthly, setMonthly] = useState('5000')
  const [currentAge, setCurrentAge] = useState('30')
  const [retirementAge, setRetirementAge] = useState('60')
  const [expectedReturn, setExpectedReturn] = useState('10')
  const [annuityRate, setAnnuityRate] = useState('6')
  const [result, setResult] = useState(null)

  const calculate = () => {
    const years = parseInt(retirementAge) - parseInt(currentAge)
    if (years <= 0) return
    setResult(npsCorpus({
      monthly: parseFloat(monthly) || 0,
      years,
      expectedReturn: parseFloat(expectedReturn) || 10,
      annuityRate: parseFloat(annuityRate) || 6,
    }))
  }

  return (
    <>
      <Helmet>
        <title>Free NPS Calculator — National Pension System Calculator India | GetFeedio</title>
        <meta name="description" content="Calculate NPS corpus, lump sum, and monthly pension at retirement. Free NPS calculator for India with tax benefit details." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 720 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>NPS Calculator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Calculate your National Pension System corpus and estimated monthly pension at retirement.</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginBottom: 20 }}>
            {[
              { label: 'Monthly Contribution (₹)', val: monthly, set: setMonthly },
              { label: 'Current Age', val: currentAge, set: setCurrentAge },
              { label: 'Retirement Age', val: retirementAge, set: setRetirementAge },
              { label: 'Expected Return (%)', val: expectedReturn, set: setExpectedReturn },
              { label: 'Annuity Rate (%)', val: annuityRate, set: setAnnuityRate },
            ].map(f => (
              <div key={f.label}>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{f.label}</label>
                <input type="number" value={f.val} onChange={e => f.set(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 12px', color: 'var(--text)', fontSize: 14, outline: 'none' }}
                />
              </div>
            ))}
          </div>

          <button onClick={calculate} style={{ background: 'var(--brand)', border: 'none', borderRadius: 'var(--radius)', padding: '12px 28px', color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginBottom: 24 }}>
            Calculate NPS Returns
          </button>

          {result && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14, marginBottom: 20 }}>
                {[
                  { label: 'Total Corpus', value: fmt(result.corpus), color: 'var(--brand)' },
                  { label: 'Lump Sum (60%)', value: fmt(result.lumpSum), color: 'var(--text)' },
                  { label: 'Annuity Fund (40%)', value: fmt(result.annuityCorpus), color: 'var(--text)' },
                  { label: 'Monthly Pension', value: fmt(result.monthlyPension), color: 'var(--success)' },
                  { label: 'Total Invested', value: fmt(result.totalInvested), color: 'var(--text-2)' },
                ].map(c => (
                  <div key={c.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '18px 16px', textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: c.color }}>{c.value}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>{c.label}</div>
                  </div>
                ))}
              </div>

              <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px 16px', fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6 }}>
                <strong style={{ color: 'var(--brand)' }}>Tax Benefit:</strong> NPS contributions qualify for an additional ₹50,000 deduction under Section 80CCD(1B), over and above the ₹1.5L under 80C.
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
