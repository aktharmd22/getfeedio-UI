import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'

const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN')
const fmtPct = (n) => n.toFixed(2) + '%'

export default function MutualFundCagrCalculator() {
  const [mode, setMode] = useState('cagr') // cagr | returns
  const [invested, setInvested] = useState('100000')
  const [currentValue, setCurrentValue] = useState('180000')
  const [years, setYears] = useState('5')
  const [cagr, setCagr] = useState('12')
  const [result, setResult] = useState(null)

  const calculate = () => {
    if (mode === 'cagr') {
      const P = parseFloat(invested) || 0
      const V = parseFloat(currentValue) || 0
      const T = parseFloat(years) || 1
      if (P <= 0 || V <= 0 || T <= 0) return
      const cagrVal = (Math.pow(V / P, 1 / T) - 1) * 100
      const absoluteReturn = ((V - P) / P) * 100
      setResult({ type: 'cagr', cagr: cagrVal, absoluteReturn, gain: V - P, invested: P, value: V, years: T })
    } else {
      const P = parseFloat(invested) || 0
      const C = parseFloat(cagr) || 0
      const T = parseFloat(years) || 1
      const value = P * Math.pow(1 + C / 100, T)
      const gain = value - P
      setResult({ type: 'returns', cagr: C, value, gain, invested: P, years: T, absoluteReturn: (gain / P) * 100 })
    }
  }

  return (
    <>
      <Helmet>
        <title>Free Mutual Fund CAGR Calculator — Investment Returns Calculator | GetFeedio</title>
        <meta name="description" content="Calculate CAGR of your mutual fund investments or find expected returns at a given CAGR. Free investment returns calculator." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 680 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Mutual Fund CAGR Calculator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Calculate CAGR (Compound Annual Growth Rate) from your investment or find future value at a given CAGR.</p>

          <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: 4, width: 'fit-content' }}>
            {[['cagr', 'Calculate CAGR'], ['returns', 'Calculate Returns']].map(([k, l]) => (
              <button key={k} onClick={() => { setMode(k); setResult(null) }} style={{
                padding: '8px 20px', borderRadius: 'calc(var(--radius) - 2px)',
                border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                background: mode === k ? 'var(--surface)' : 'transparent',
                color: mode === k ? 'var(--text)' : 'var(--text-3)',
                boxShadow: mode === k ? '0 1px 4px rgba(0,0,0,0.15)' : 'none',
              }}>{l}</button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginBottom: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Amount Invested (₹)</label>
              <input type="number" value={invested} onChange={e => setInvested(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 12px', color: 'var(--text)', fontSize: 14, outline: 'none' }}
              />
            </div>
            {mode === 'cagr' ? (
              <div>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Current Value (₹)</label>
                <input type="number" value={currentValue} onChange={e => setCurrentValue(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 12px', color: 'var(--text)', fontSize: 14, outline: 'none' }}
                />
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Expected CAGR (%)</label>
                <input type="number" value={cagr} onChange={e => setCagr(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 12px', color: 'var(--text)', fontSize: 14, outline: 'none' }}
                />
              </div>
            )}
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Investment Period (Years)</label>
              <input type="number" value={years} onChange={e => setYears(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 12px', color: 'var(--text)', fontSize: 14, outline: 'none' }}
              />
            </div>
          </div>

          <button onClick={calculate} style={{ background: 'var(--brand)', border: 'none', borderRadius: 'var(--radius)', padding: '12px 28px', color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginBottom: 24 }}>
            Calculate
          </button>

          {result && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
              {[
                { label: result.type === 'cagr' ? 'CAGR' : 'Expected CAGR', value: fmtPct(result.cagr), color: 'var(--brand)', big: true },
                { label: 'Future Value', value: fmt(result.value), color: 'var(--text)' },
                { label: 'Total Gain', value: fmt(result.gain), color: result.gain >= 0 ? 'var(--success)' : 'var(--danger)' },
                { label: 'Absolute Return', value: fmtPct(result.absoluteReturn), color: result.absoluteReturn >= 0 ? 'var(--success)' : 'var(--danger)' },
              ].map(c => (
                <div key={c.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '18px', textAlign: 'center' }}>
                  <div style={{ fontSize: c.big ? 32 : 24, fontWeight: 800, color: c.color }}>{c.value}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>{c.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
