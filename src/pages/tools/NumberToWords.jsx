import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check } from 'lucide-react'

const ones = ['','one','two','three','four','five','six','seven','eight','nine',
  'ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen']
const tens = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']

function numToWords(n, currency = false) {
  if (isNaN(n)) return 'Invalid number'
  n = Math.abs(Math.round(n))
  if (n === 0) return currency ? 'zero rupees only' : 'zero'
  const result = convertGroup(n)
  return currency ? result.trim() + ' rupees only' : result.trim()
}

function convertGroup(n) {
  if (n === 0) return ''
  if (n < 20) return ones[n] + ' '
  if (n < 100) return tens[Math.floor(n/10)] + ' ' + (n%10 ? ones[n%10] + ' ' : '')
  if (n < 1000) return ones[Math.floor(n/100)] + ' hundred ' + convertGroup(n%100)
  if (n < 100000) return convertGroup(Math.floor(n/1000)) + 'thousand ' + convertGroup(n%1000)
  if (n < 10000000) return convertGroup(Math.floor(n/100000)) + 'lakh ' + convertGroup(n%100000)
  if (n < 1000000000) return convertGroup(Math.floor(n/10000000)) + 'crore ' + convertGroup(n%10000000)
  return convertGroup(Math.floor(n/1000000000)) + 'billion ' + convertGroup(n%1000000000)
}

export default function NumberToWords() {
  const [input, setInput] = useState('1234567')
  const [currency, setCurrency] = useState(false)
  const [copied, setCopied] = useState(false)

  const output = input.trim() ? numToWords(parseFloat(input), currency) : ''
  const capitalized = output ? output.charAt(0).toUpperCase() + output.slice(1) : ''

  const copy = () => {
    navigator.clipboard.writeText(capitalized)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const EXAMPLES = [100, 1000, 12345, 100000, 1000000, 10000000, 999999999]

  return (
    <>
      <Helmet>
        <title>Free Number to Words Converter — Convert Numbers to English Words | GetFeedio</title>
        <meta name="description" content="Convert any number to English words. Supports Indian numbering system (lakhs, crores). Cheque writing mode with 'rupees only'. Free online tool." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 680 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Number to Words Converter</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Convert numbers to English words using the Indian numbering system (lakhs and crores).</p>

          <div style={{ marginBottom: 16 }}>
            <input
              type="number"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Enter a number..."
              style={{
                width: '100%', boxSizing: 'border-box',
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '14px 16px',
                color: 'var(--text)', fontSize: 20, fontFamily: 'monospace',
                outline: 'none', fontWeight: 600,
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <button
              onClick={() => setCurrency(!currency)}
              style={{
                background: currency ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${currency ? 'var(--brand)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)', padding: '8px 16px',
                color: currency ? 'var(--brand)' : 'var(--text-2)',
                fontSize: 13, cursor: 'pointer',
              }}
            >
              ₹ Cheque / Currency mode
            </button>
          </div>

          {capitalized && (
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', marginBottom: 16 }}>
              <div style={{ fontSize: 18, color: 'var(--text)', lineHeight: 1.6, fontStyle: currency ? 'italic' : 'normal' }}>
                {capitalized}
              </div>
              <button onClick={copy} style={{
                marginTop: 14, background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '8px 16px',
                fontSize: 13, color: 'var(--text-2)', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 6,
              }}>
                {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
              </button>
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {EXAMPLES.map(n => (
              <button key={n} onClick={() => setInput(String(n))} style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 20, padding: '5px 14px',
                fontSize: 13, color: 'var(--text-3)', cursor: 'pointer',
              }}>{n.toLocaleString('en-IN')}</button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
