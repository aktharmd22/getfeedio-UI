import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check } from 'lucide-react'

function toSlug(text, separator = '-') {
  return text
    .toLowerCase()
    .trim()
    .replace(/[àáâãäå]/g, 'a')
    .replace(/[èéêë]/g, 'e')
    .replace(/[ìíîï]/g, 'i')
    .replace(/[òóôõö]/g, 'o')
    .replace(/[ùúûü]/g, 'u')
    .replace(/[ñ]/g, 'n')
    .replace(/[ç]/g, 'c')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, separator)
    .replace(new RegExp(`^${separator}|${separator}$`, 'g'), '')
}

export default function SlugGenerator() {
  const [input, setInput] = useState('')
  const [separator, setSeparator] = useState('-')
  const [copied, setCopied] = useState(null)

  const slug = toSlug(input, separator)
  const kebab = toSlug(input, '-')
  const snake = toSlug(input, '_')
  const noSep = toSlug(input, '')

  const copy = (val, key) => {
    navigator.clipboard.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1500)
  }

  const EXAMPLES = ['Hello World!', 'My Blog Post Title', 'React + TypeScript Tutorial', 'Café au Lait', '2024 Best Tools']

  return (
    <>
      <Helmet>
        <title>Free Slug Generator — URL Slug Creator Online | GetFeedio</title>
        <meta name="description" content="Convert any text to URL-friendly slugs. Generate kebab-case, snake_case, and custom separator slugs for blog posts and URLs. Free online slug generator." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 680 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Slug Generator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Convert any text to URL-friendly slugs. Perfect for blog posts, page URLs, and file names.</p>

          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Enter title or text..."
            style={{
              width: '100%', boxSizing: 'border-box',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '14px 16px',
              color: 'var(--text)', fontSize: 16, outline: 'none', marginBottom: 16,
            }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
            {[
              { label: 'Kebab-case (URL)', value: kebab, key: 'kebab' },
              { label: 'Snake_case', value: snake, key: 'snake' },
              { label: 'No separator', value: noSep, key: 'none' },
            ].map(r => (
              <div key={r.key} style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '14px 16px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
              }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>{r.label}</div>
                  <code style={{ fontSize: 15, color: 'var(--brand)', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                    {r.value || <span style={{ color: 'var(--text-3)' }}>—</span>}
                  </code>
                </div>
                <button onClick={() => copy(r.value, r.key)} disabled={!r.value} style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 8, padding: '7px 12px', fontSize: 12,
                  color: 'var(--text-2)', cursor: r.value ? 'pointer' : 'default', flexShrink: 0,
                  display: 'flex', alignItems: 'center', gap: 4,
                }}>
                  {copied === r.key ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                </button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {EXAMPLES.map(ex => (
              <button key={ex} onClick={() => setInput(ex)} style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 20, padding: '5px 12px',
                fontSize: 13, color: 'var(--text-3)', cursor: 'pointer',
              }}>{ex}</button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
