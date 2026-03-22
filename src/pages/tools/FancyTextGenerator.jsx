import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { convertToFont, FONT_LIST } from '@/lib/unicodeFonts'
import { Copy, Check } from 'lucide-react'

export default function FancyTextGenerator() {
  const [input, setInput] = useState('')
  const [copied, setCopied] = useState(null)

  const results = FONT_LIST.map(f => ({ ...f, output: convertToFont(input || 'Type something...', f.key) }))

  const copy = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 1500)
  }

  const copyAll = () => {
    const all = results.map(r => `${r.label}:\n${r.output}`).join('\n\n')
    navigator.clipboard.writeText(all)
    setCopied('all')
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <>
      <Helmet>
        <title>Fancy Text Generator — Cool Unicode Fonts for Instagram & WhatsApp | GetFeedio</title>
        <meta name="description" content="Generate fancy text in 14+ Unicode styles for Instagram bios, WhatsApp, and social media. Bold, italic, cursive, strikethrough, and more. Free." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 860 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Fancy Text Generator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Generate your text in 14 Unicode font styles — perfect for Instagram, WhatsApp, and social media.</p>

          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type your text here..."
              style={{
                flex: 1, minWidth: 200,
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '12px 16px',
                color: 'var(--text)', fontSize: 16, outline: 'none',
              }}
            />
            <button
              onClick={copyAll}
              style={{
                background: 'var(--brand-dim)', border: '1px solid rgba(66,133,244,0.3)',
                borderRadius: 'var(--radius)', padding: '12px 18px',
                color: 'var(--brand)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              {copied === 'all' ? <><Check size={13} /> Copied!</> : <><Copy size={13} /> Copy All</>}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {results.map((r, i) => (
              <div key={r.key} style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '14px 16px',
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                  <span style={{ fontSize: 11, color: 'var(--text-3)', minWidth: 120, flexShrink: 0 }}>
                    {r.label}
                    {i < 3 && (
                      <span style={{ marginLeft: 6, fontSize: 10, background: 'var(--brand-dim)', color: 'var(--brand)', borderRadius: 8, padding: '1px 6px' }}>Popular</span>
                    )}
                  </span>
                  <span style={{
                    fontSize: 18, color: 'var(--text)', overflow: 'hidden',
                    textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    fontFamily: "'Cambria Math', 'STIX Two Math', 'Noto Sans Math', 'Segoe UI Symbol', 'Apple Symbols', serif",
                  }}>
                    {r.output}
                  </span>
                </div>
                <button
                  onClick={() => copy(r.output, r.key)}
                  style={{
                    background: copied === r.key ? 'var(--success-bg)' : 'var(--surface-2)',
                    border: `1px solid ${copied === r.key ? 'var(--success)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)', padding: '6px 12px',
                    color: copied === r.key ? 'var(--success)' : 'var(--text-2)',
                    fontSize: 12, cursor: 'pointer', flexShrink: 0,
                    display: 'flex', alignItems: 'center', gap: 4,
                  }}
                >
                  {copied === r.key ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
