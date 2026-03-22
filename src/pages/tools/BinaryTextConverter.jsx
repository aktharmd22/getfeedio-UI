import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check, ArrowLeftRight } from 'lucide-react'

function textToBinary(text) {
  return text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')
}

function binaryToText(binary) {
  return binary.trim().split(/\s+/).map(b => {
    const code = parseInt(b, 2)
    return isNaN(code) ? '?' : String.fromCharCode(code)
  }).join('')
}

export default function BinaryTextConverter() {
  const [mode, setMode] = useState('text2bin')
  const [text, setText] = useState('')
  const [binary, setBinary] = useState('')
  const [copied, setCopied] = useState(false)

  const handleText = (val) => {
    setText(val)
    setBinary(textToBinary(val))
  }

  const handleBinary = (val) => {
    setBinary(val)
    setText(binaryToText(val))
  }

  const copy = () => {
    navigator.clipboard.writeText(mode === 'text2bin' ? binary : text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <>
      <Helmet>
        <title>Free Binary to Text Converter — Text to Binary Online | GetFeedio</title>
        <meta name="description" content="Convert text to binary code and binary to text instantly. Free online binary text converter. Supports all ASCII characters." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 800 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Binary ↔ Text Converter</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Convert text to binary code (8-bit ASCII) or decode binary back to readable text.</p>

          <div style={{ display: 'flex', gap: 8, marginBottom: 20, alignItems: 'center' }}>
            <button onClick={() => setMode(mode === 'text2bin' ? 'bin2text' : 'text2bin')} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 16px',
              color: 'var(--text-2)', fontSize: 13, cursor: 'pointer',
            }}>
              <ArrowLeftRight size={14} />
              {mode === 'text2bin' ? 'Text → Binary' : 'Binary → Text'} (Switch)
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{mode === 'text2bin' ? 'Text Input' : 'Binary Input'}</div>
              <textarea
                value={mode === 'text2bin' ? text : binary}
                onChange={e => mode === 'text2bin' ? handleText(e.target.value) : handleBinary(e.target.value)}
                rows={12}
                placeholder={mode === 'text2bin' ? 'Type or paste text...' : '01001000 01100101 01101100 01101100 01101111'}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '12px',
                  color: 'var(--text)', fontSize: 14,
                  fontFamily: mode === 'bin2text' ? 'monospace' : 'inherit',
                  resize: 'vertical', outline: 'none', lineHeight: 1.6,
                }}
              />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{mode === 'text2bin' ? 'Binary Output' : 'Text Output'}</span>
                <button onClick={copy} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '3px 10px', fontSize: 11, color: 'var(--text-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                </button>
              </div>
              <div style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '12px',
                minHeight: 260, fontFamily: 'monospace', fontSize: 13,
                color: 'var(--text)', wordBreak: 'break-all',
                lineHeight: 1.8, overflowY: 'auto',
              }}>
                {(mode === 'text2bin' ? binary : text) || <span style={{ color: 'var(--text-3)' }}>Output appears here</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
