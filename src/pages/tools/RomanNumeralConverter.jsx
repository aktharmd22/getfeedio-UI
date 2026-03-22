import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { ArrowLeftRight, Copy, Check } from 'lucide-react'

const ROMAN_MAP = [
  [1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],
  [50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I'],
]

function toRoman(num) {
  if (num < 1 || num > 3999) return 'Out of range (1–3999)'
  let result = ''
  for (const [val, sym] of ROMAN_MAP) {
    while (num >= val) { result += sym; num -= val }
  }
  return result
}

function fromRoman(str) {
  const s = str.toUpperCase().trim()
  const values = { I:1,V:5,X:10,L:50,C:100,D:500,M:1000 }
  let result = 0
  for (let i = 0; i < s.length; i++) {
    const cur = values[s[i]]
    const next = values[s[i+1]]
    if (!cur) return NaN
    result += (next && cur < next) ? -cur : cur
  }
  return result
}

export default function RomanNumeralConverter() {
  const [mode, setMode] = useState('to') // to | from
  const [arabic, setArabic] = useState('2024')
  const [roman, setRoman] = useState('MMXXIV')
  const [copied, setCopied] = useState(false)

  const handleArabic = (val) => {
    setArabic(val)
    setRoman(val ? toRoman(parseInt(val)) : '')
  }

  const handleRoman = (val) => {
    setRoman(val)
    const n = fromRoman(val)
    setArabic(isNaN(n) || n <= 0 ? 'Invalid' : String(n))
  }

  const result = mode === 'to' ? roman : arabic
  const copy = () => {
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const EXAMPLES = [
    [1, 'I'], [4, 'IV'], [9, 'IX'], [14, 'XIV'], [40, 'XL'],
    [90, 'XC'], [399, 'CCCXCIX'], [1999, 'MCMXCIX'], [2024, 'MMXXIV'], [3999, 'MMMCMXCIX'],
  ]

  return (
    <>
      <Helmet>
        <title>Free Roman Numeral Converter — Arabic to Roman Numerals | GetFeedio</title>
        <meta name="description" content="Convert numbers to Roman numerals and Roman numerals to Arabic numbers. Free online Roman numeral converter and translator." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 680 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Roman Numeral Converter</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Convert between Arabic numbers and Roman numerals. Supports 1 to 3,999.</p>

          <button onClick={() => setMode(mode === 'to' ? 'from' : 'to')} style={{
            display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20,
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '8px 16px',
            color: 'var(--text-2)', fontSize: 13, cursor: 'pointer',
          }}>
            <ArrowLeftRight size={14} />
            {mode === 'to' ? 'Arabic → Roman' : 'Roman → Arabic'} (Switch)
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{mode === 'to' ? 'Arabic Number (1–3999)' : 'Roman Numeral'}</div>
              <input
                value={mode === 'to' ? arabic : roman}
                onChange={e => mode === 'to' ? handleArabic(e.target.value) : handleRoman(e.target.value)}
                placeholder={mode === 'to' ? '2024' : 'MMXXIV'}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '13px 16px',
                  color: 'var(--text)', fontSize: 18, fontFamily: 'monospace', outline: 'none',
                }}
              />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{mode === 'to' ? 'Roman Numeral' : 'Arabic Number'}</span>
                <button onClick={copy} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '3px 10px', fontSize: 11, color: 'var(--text-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                </button>
              </div>
              <div style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '13px 16px',
                fontSize: 24, fontFamily: 'monospace', fontWeight: 700,
                color: 'var(--brand)', minHeight: 54, display: 'flex', alignItems: 'center',
              }}>
                {result || <span style={{ color: 'var(--text-3)', fontSize: 14, fontWeight: 400 }}>Output</span>}
              </div>
            </div>
          </div>

          {/* Reference table */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-3)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Reference examples</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
              {EXAMPLES.map(([n, r]) => (
                <button key={n} onClick={() => { if (mode === 'to') handleArabic(String(n)); else handleRoman(r) }}
                  style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-2)' }}>{n}</span>
                  <span style={{ fontSize: 13, fontFamily: 'monospace', color: 'var(--brand)' }}>{r}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
