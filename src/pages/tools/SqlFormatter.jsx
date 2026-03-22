import React, { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check } from 'lucide-react'
import { format } from 'sql-formatter'

const DIALECTS = ['sql', 'mysql', 'postgresql', 'sqlite', 'bigquery']

export default function SqlFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [dialect, setDialect] = useState('sql')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!input.trim()) { setOutput(''); setError(''); return }
    try {
      const result = format(input, {
        language: dialect, tabWidth: 2, keywordCase: 'upper',
      })
      setOutput(result)
      setError('')
    } catch (e) {
      setError(e.message)
      setOutput('')
    }
  }, [input, dialect])

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const download = () => {
    const blob = new Blob([output], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'formatted.sql'
    a.click()
  }

  const KEYWORDS_BLUE = /\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|TRUNCATE)\b/g
  const KEYWORDS_GREEN = /\b(FROM|WHERE|JOIN|ON|LEFT|RIGHT|INNER|OUTER|GROUP|ORDER|HAVING|LIMIT|OFFSET|AS|INTO|VALUES|SET|TABLE|DATABASE|INDEX)\b/g
  const KEYWORDS_AMBER = /\b(AND|OR|NOT|IN|IS|NULL|LIKE|BETWEEN|EXISTS|UNION|ALL|DISTINCT|CASE|WHEN|THEN|ELSE|END)\b/g

  const highlight = (sql) => {
    if (!sql) return ''
    return sql
      .replace(KEYWORDS_BLUE, '<span style="color:var(--brand)">$1</span>')
      .replace(KEYWORDS_GREEN, '<span style="color:var(--success)">$1</span>')
      .replace(KEYWORDS_AMBER, '<span style="color:var(--warning)">$1</span>')
  }

  return (
    <>
      <Helmet>
        <title>Free SQL Formatter & Beautifier Online | GetFeedio</title>
        <meta name="description" content="Format and beautify SQL queries instantly. Supports MySQL, PostgreSQL, SQLite, and more. Free online SQL formatter tool." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 960 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>SQL Formatter & Beautifier</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Format and beautify SQL queries with syntax highlighting. Supports multiple SQL dialects.</p>


          <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <select value={dialect} onChange={e => setDialect(e.target.value)} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '9px 14px',
              color: 'var(--text)', fontSize: 13, outline: 'none', textTransform: 'capitalize',
            }}>
              {DIALECTS.map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
            </select>
            {output && (
              <>
                <button onClick={copy} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '9px 14px', fontSize: 13, color: 'var(--text-2)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                </button>
                <button onClick={download} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '9px 14px', fontSize: 13, color: 'var(--text-2)', cursor: 'pointer' }}>
                  Download .sql
                </button>
              </>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>SQL Input</div>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                rows={20}
                placeholder="SELECT * FROM users WHERE id = 1 AND status = 'active' ORDER BY created_at DESC LIMIT 10;"
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '12px',
                  color: 'var(--text)', fontSize: 13, fontFamily: 'monospace',
                  resize: 'vertical', outline: 'none', lineHeight: 1.5,
                }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Formatted Output</div>
              {error ? (
                <div style={{ padding: '12px', background: 'var(--danger-bg)', border: '1px solid var(--danger)', borderRadius: 'var(--radius)', color: 'var(--danger)', fontSize: 13 }}>{error}</div>
              ) : (
                <div
                  style={{
                    background: '#0d0d14', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '12px',
                    minHeight: 400, fontFamily: 'monospace', fontSize: 13,
                    lineHeight: 1.6, overflowY: 'auto', whiteSpace: 'pre-wrap',
                    color: '#e2e8f0',
                  }}
                  dangerouslySetInnerHTML={{ __html: output ? highlight(output) : '<span style="color:var(--text-3)">Formatted SQL will appear here</span>' }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
