import React, { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check } from 'lucide-react'
import { JSONPath } from 'jsonpath-plus'

const EXAMPLES = [
  { label: '$.store.book[*].author', desc: 'All author names' },
  { label: '$..price', desc: 'All prices recursively' },
  { label: '$.*', desc: 'All top-level values' },
  { label: '$..[0]', desc: 'First item of every array' },
]

const SAMPLE_JSON = `{
  "store": {
    "book": [
      { "title": "Moby Dick", "author": "Herman Melville", "price": 8.99 },
      { "title": "1984", "author": "George Orwell", "price": 7.99 },
      { "title": "Dune", "author": "Frank Herbert", "price": 12.99 }
    ],
    "bicycle": { "color": "red", "price": 19.99 }
  }
}`

export default function JsonPathTester() {
  const [json, setJson] = useState(SAMPLE_JSON)
  const [path, setPath] = useState('$.store.book[*].author')
  const [results, setResults] = useState([])
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!json.trim() || !path.trim()) { setResults([]); setError(''); return }
    let cancelled = false
    const t = setTimeout(() => {
      try {
        const parsed = JSON.parse(json)
        const res = JSONPath({ path, json: parsed, resultType: 'all' })
        if (!cancelled) {
          setResults(res)
          setError('')
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.message)
          setResults([])
        }
      }
    }, 400)
    return () => { cancelled = true; clearTimeout(t) }

  }, [json, path])

  const copy = () => {
    navigator.clipboard.writeText(JSON.stringify(results.map(r => r.value), null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <>
      <Helmet>
        <title>Free JSONPath Tester — Test JSONPath Expressions Online | GetFeedio</title>
        <meta name="description" content="Test and debug JSONPath expressions against any JSON data. See matching nodes instantly. Free online JSONPath tester tool." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 960 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>JSONPath Tester</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Test JSONPath expressions against JSON data and see matching nodes instantly.</p>

          {/* Path input */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>JSONPath Expression</label>
            <input
              value={path}
              onChange={e => setPath(e.target.value)}
              placeholder="$.store.book[*].author"
              style={{
                width: '100%', boxSizing: 'border-box',
                background: 'var(--surface)', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)', padding: '11px 16px',
                color: 'var(--text)', fontSize: 15, fontFamily: 'monospace', outline: 'none',
              }}
            />
          </div>

          {/* Examples */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {EXAMPLES.map(ex => (
              <button key={ex.label} onClick={() => setPath(ex.label)} title={ex.desc} style={{
                background: path === ex.label ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${path === ex.label ? 'var(--brand)' : 'var(--border)'}`,
                borderRadius: 20, padding: '5px 12px',
                color: path === ex.label ? 'var(--brand)' : 'var(--text-3)',
                fontSize: 12, fontFamily: 'monospace', cursor: 'pointer',
              }}>{ex.label}</button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>JSON Input</div>
              <textarea
                value={json}
                onChange={e => setJson(e.target.value)}
                rows={18}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '12px',
                  color: 'var(--text)', fontSize: 12, fontFamily: 'monospace',
                  resize: 'vertical', outline: 'none', lineHeight: 1.5,
                }}
              />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
                  Results {results.length > 0 ? `(${results.length} match${results.length !== 1 ? 'es' : ''})` : ''}
                </span>
                {results.length > 0 && (
                  <button onClick={copy} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '3px 10px', fontSize: 11, color: 'var(--text-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                    {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy as JSON</>}
                  </button>
                )}
              </div>
              {error ? (
                <div style={{ padding: '12px', background: 'var(--danger-bg)', border: '1px solid var(--danger)', borderRadius: 'var(--radius)', color: 'var(--danger)', fontSize: 13 }}>{error}</div>
              ) : (
                <div style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '12px',
                  minHeight: 360, overflowY: 'auto',
                }}>
                  {results.length === 0 ? (
                    <span style={{ color: 'var(--text-3)', fontSize: 13 }}>
                      {json.trim() && path.trim() ? 'No matches found for this path.' : 'Results will appear here'}
                    </span>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {results.map((r, i) => (
                        <div key={i} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px' }}>
                          <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4, fontFamily: 'monospace' }}>{r.path}</div>
                          <pre style={{ margin: 0, fontSize: 13, color: 'var(--brand)', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                            {JSON.stringify(r.value, null, 2)}
                          </pre>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
