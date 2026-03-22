import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check } from 'lucide-react'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

const PRESETS = [
  { label: 'Every minute',       value: '* * * * *' },
  { label: 'Every hour',         value: '0 * * * *' },
  { label: 'Every day midnight', value: '0 0 * * *' },
  { label: 'Every Mon 9am',      value: '0 9 * * 1' },
  { label: '1st of month',       value: '0 0 1 * *' },
  { label: 'Every weekday 9am',  value: '0 9 * * 1-5' },
  { label: 'Every 15 minutes',   value: '*/15 * * * *' },
]

function explainCron(expr) {
  try {
    const parts = expr.split(' ')
    if (parts.length !== 5) return 'Invalid expression (need 5 parts)'
    const [min, hour, dom, month, dow] = parts
    const minStr  = min   === '*' ? 'every minute'  : min.startsWith('*/') ? `every ${min.slice(2)} minutes` : `at minute ${min}`
    const hourStr = hour  === '*' ? 'every hour'    : `at ${hour.padStart(2,'0')}:00`
    const domStr  = dom   === '*' ? 'every day'     : `on day ${dom}`
    const monthStr= month === '*' ? 'every month'   : `in ${MONTHS[parseInt(month)-1] || month}`
    const dowStr  = dow   === '*' ? ''              : `on ${dow.split('-').map(d => DAYS[parseInt(d)] || d).join('–')}`
    return `Runs ${minStr}, ${hourStr}, ${domStr} of ${monthStr}${dowStr ? ', ' + dowStr : ''}`
  } catch { return 'Could not parse expression' }
}

export default function CronExpressionBuilder() {
  const [min, setMin] = useState('*')
  const [hour, setHour] = useState('*')
  const [dom, setDom] = useState('*')
  const [month, setMonth] = useState('*')
  const [dow, setDow] = useState([])
  const [copied, setCopied] = useState(false)

  const expr = [
    min || '*',
    hour || '*',
    dom || '*',
    month || '*',
    dow.length ? dow.join(',') : '*',
  ].join(' ')

  const toggleDay = (d) => {
    setDow(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d].sort())
  }

  const applyPreset = (val) => {
    const [m, h, d, mo, dw] = val.split(' ')
    setMin(m); setHour(h); setDom(d); setMonth(mo)
    setDow(dw === '*' ? [] : dw.split(','))
  }

  const copy = () => {
    navigator.clipboard.writeText(expr)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <>
      <Helmet>
        <title>Free Cron Expression Builder & Parser — Visual Cron Generator | GetFeedio</title>
        <meta name="description" content="Build cron expressions visually or parse any cron string to plain English. Free online cron expression builder and validator." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 720 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Cron Expression Builder</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Build and understand cron expressions visually. See plain-English explanation instantly.</p>

          {/* Generated expression */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '20px 24px', marginBottom: 20,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <code style={{ fontSize: 28, fontFamily: 'monospace', fontWeight: 700, color: 'var(--brand)', letterSpacing: '0.08em' }}>{expr}</code>
              <button onClick={copy} style={{
                background: 'var(--brand-dim)', border: '1px solid rgba(46,126,239,0.3)',
                borderRadius: 'var(--radius)', padding: '8px 16px',
                color: 'var(--brand)', fontSize: 13, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
              </button>
            </div>
            <div style={{ marginTop: 12, fontSize: 14, color: 'var(--text-2)', fontStyle: 'italic' }}>
              {explainCron(expr)}
            </div>
          </div>

          {/* Visual builder */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            {[
              { label: 'Minute (0–59)', val: min, set: setMin, placeholder: '* or 0-59 or */15' },
              { label: 'Hour (0–23)', val: hour, set: setHour, placeholder: '* or 0-23 or 9' },
              { label: 'Day of Month (1–31)', val: dom, set: setDom, placeholder: '* or 1-31' },
              { label: 'Month (1–12)', val: month, set: setMonth, placeholder: '* or 1-12 or 6' },
            ].map(f => (
              <div key={f.label}>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{f.label}</label>
                <input
                  value={f.val}
                  onChange={e => f.set(e.target.value)}
                  placeholder={f.placeholder}
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '10px 12px',
                    color: 'var(--text)', fontSize: 14, fontFamily: 'monospace', outline: 'none',
                  }}
                />
              </div>
            ))}
          </div>

          {/* Weekday checkboxes */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>Day of Week</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {DAYS.map((d, i) => (
                <button key={d} onClick={() => toggleDay(String(i))} style={{
                  background: dow.includes(String(i)) ? 'var(--brand-dim)' : 'var(--surface-2)',
                  border: `1px solid ${dow.includes(String(i)) ? 'var(--brand)' : 'var(--border)'}`,
                  borderRadius: 8, padding: '7px 14px',
                  color: dow.includes(String(i)) ? 'var(--brand)' : 'var(--text-2)',
                  fontSize: 13, cursor: 'pointer', fontWeight: 500,
                }}>{d}</button>
              ))}
              {dow.length > 0 && (
                <button onClick={() => setDow([])} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '7px 12px', fontSize: 12, color: 'var(--text-3)', cursor: 'pointer' }}>Clear</button>
              )}
            </div>
          </div>

          {/* Presets */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Quick presets</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {PRESETS.map(p => (
                <button key={p.label} onClick={() => applyPreset(p.value)} style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 20, padding: '6px 14px',
                  fontSize: 13, color: 'var(--text-2)', cursor: 'pointer',
                }}>
                  {p.label}
                  <code style={{ marginLeft: 8, fontSize: 11, color: 'var(--text-3)', fontFamily: 'monospace' }}>{p.value}</code>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
