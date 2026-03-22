import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { hraExemption } from '@/lib/salaryCalc'

const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

export default function HraExemptionCalculator() {
  const [basicSalary, setBasicSalary] = useState('30000')
  const [actualHRA, setActualHRA] = useState('15000')
  const [rentPaid, setRentPaid] = useState('18000')
  const [isMetro, setIsMetro] = useState(true)
  const [result, setResult] = useState(null)

  const calculate = () => {
    setResult(hraExemption({
      actualHRA: parseFloat(actualHRA) || 0,
      basicSalary: parseFloat(basicSalary) || 0,
      rentPaid: parseFloat(rentPaid) || 0,
      isMetro,
    }))
  }

  return (
    <>
      <Helmet>
        <title>Free HRA Exemption Calculator — HRA Tax Exemption India | GetFeedio</title>
        <meta name="description" content="Calculate HRA exemption amount for income tax. Find taxable vs exempt HRA as per Indian income tax rules. Free HRA calculator." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 680 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>HRA Exemption Calculator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Calculate HRA tax exemption as per Indian income tax rules. The exemption is the minimum of 3 conditions.</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginBottom: 16 }}>
            {[
              { label: 'Basic Salary (₹/month)', val: basicSalary, set: setBasicSalary },
              { label: 'Actual HRA Received (₹/month)', val: actualHRA, set: setActualHRA },
              { label: 'Rent Paid (₹/month)', val: rentPaid, set: setRentPaid },
            ].map(f => (
              <div key={f.label}>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{f.label}</label>
                <input type="number" value={f.val} onChange={e => f.set(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 12px', color: 'var(--text)', fontSize: 14, outline: 'none' }}
                />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {[true, false].map(metro => (
              <button key={String(metro)} onClick={() => setIsMetro(metro)} style={{
                background: isMetro === metro ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${isMetro === metro ? 'var(--brand)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)', padding: '10px 20px',
                color: isMetro === metro ? 'var(--brand)' : 'var(--text-2)',
                fontSize: 14, cursor: 'pointer',
              }}>{metro ? 'Metro City (50% HRA)' : 'Non-Metro (40% HRA)'}</button>
            ))}
          </div>

          <button onClick={calculate} style={{ background: 'var(--brand)', border: 'none', borderRadius: 'var(--radius)', padding: '12px 28px', color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginBottom: 24 }}>
            Calculate HRA Exemption
          </button>

          {result && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
                <div style={{ background: 'var(--success-bg)', border: '1px solid var(--success)', borderRadius: 'var(--radius-lg)', padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--success)' }}>{fmt(result.exemption)}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>HRA Exemption (Tax-Free)</div>
                </div>
                <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger)', borderRadius: 'var(--radius-lg)', padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--danger)' }}>{fmt(result.taxableHRA)}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>Taxable HRA</div>
                </div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-3)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>3 Conditions (Minimum is your exemption)</div>
                {[
                  { label: 'A. Actual HRA received', value: result.a },
                  { label: `B. ${isMetro ? '50%' : '40%'} of Basic Salary`, value: result.b },
                  { label: 'C. Rent Paid − 10% of Basic', value: result.c },
                ].map((c, i) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', padding: '10px 0',
                    borderBottom: i < 2 ? '1px solid var(--border)' : 'none',
                    background: c.value === result.exemption ? 'rgba(34,197,94,0.06)' : 'transparent',
                    padding: '10px 8px', borderRadius: 6,
                  }}>
                    <span style={{ fontSize: 14, color: 'var(--text-2)' }}>{c.label}</span>
                    <span style={{ fontFamily: 'monospace', fontWeight: 600, color: c.value === result.exemption ? 'var(--success)' : 'var(--text)', fontSize: 14 }}>
                      {fmt(c.value)} {c.value === result.exemption ? '← Minimum' : ''}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
