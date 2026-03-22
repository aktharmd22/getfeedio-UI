import React, { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { Upload, Copy, Check, Download } from 'lucide-react'

export default function CodeDiffViewer() {
  const [original, setOriginal] = useState('')
  const [modified, setModified] = useState('')
  const [diff, setDiff] = useState([])
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [view, setView] = useState('unified') // unified | side

  useEffect(() => {
    if (!original && !modified) { setDiff([]); return }
    let cancelled = false
    const t = setTimeout(async () => {
      setLoading(true)
      try {
        const { diffLines } = await import('https://esm.sh/diff@5.2.0')
        if (!cancelled) {
          const result = diffLines(original, modified).map(part => ({
            value: part.value,
            type: part.added ? 'added' : part.removed ? 'removed' : 'unchanged',
          }))
          setDiff(result)
        }
      } catch { /* ignore */ } finally {
        if (!cancelled) setLoading(false)
      }
    }, 400)
    return () => { cancelled = true; clearTimeout(t) }
  }, [original, modified])

  const added = diff.filter(d => d.type === 'added').reduce((s, d) => s + d.value.split('\n').filter(Boolean).length, 0)
  const removed = diff.filter(d => d.type === 'removed').reduce((s, d) => s + d.value.split('\n').filter(Boolean).length, 0)

  const diffText = diff.map(d => d.value.split('\n').filter(Boolean).map(l => (d.type === 'added' ? '+ ' : d.type === 'removed' ? '- ' : '  ') + l).join('\n')).join('\n')

  const copy = () => {
    navigator.clipboard.writeText(diffText)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const download = () => {
    const blob = new Blob([diffText], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'diff.diff'
    a.click()
  }

  const lineColor = (type) => type === 'added' ? 'rgba(34,197,94,0.12)' : type === 'removed' ? 'rgba(239,68,68,0.12)' : 'transparent'
  const linePrefix = (type) => type === 'added' ? '+' : type === 'removed' ? '-' : ' '
  const lineTextColor = (type) => type === 'added' ? 'var(--success)' : type === 'removed' ? 'var(--danger)' : 'var(--text-3)'

  return (
    <>
      <Helmet>
        <title>Free Code Diff Viewer — Compare Two Code Files Online | GetFeedio</title>
        <meta name="description" content="Compare two code files or text blocks side by side. GitHub-style diff with line-by-line highlights. Free online diff viewer." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 1100 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Code Diff Viewer</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Compare two code blocks or text files and see exactly what changed.</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            {[
              { label: 'Original', val: original, set: setOriginal },
              { label: 'Modified', val: modified, set: setModified },
            ].map(p => (
              <div key={p.label}>
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{p.label}</div>
                <textarea
                  value={p.val}
                  onChange={e => p.set(e.target.value)}
                  rows={12}
                  placeholder={`Paste ${p.label.toLowerCase()} code or text here...`}
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '12px',
                    color: 'var(--text)', fontSize: 13, fontFamily: 'monospace',
                    resize: 'vertical', outline: 'none', lineHeight: 1.5,
                  }}
                />
              </div>
            ))}
          </div>

          {diff.length > 0 && (
            <>
              {/* Stats */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, color: 'var(--success)', fontWeight: 600 }}>+{added} added</span>
                <span style={{ fontSize: 13, color: 'var(--danger)', fontWeight: 600 }}>-{removed} removed</span>
                <span style={{ fontSize: 13, color: 'var(--text-3)' }}>{loading ? 'Updating...' : ''}</span>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                  <button onClick={copy} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 12px', fontSize: 12, color: 'var(--text-2)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                    {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy diff</>}
                  </button>
                  <button onClick={download} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 12px', fontSize: 12, color: 'var(--text-2)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Download size={11} /> Download .diff
                  </button>
                </div>
              </div>

              {/* Diff output */}
              <div style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', overflow: 'hidden',
              }}>
                {diff.map((part, pi) =>
                  part.value.split('\n').filter((l, i, arr) => i < arr.length - 1 || l).map((line, li) => (
                    <div key={`${pi}-${li}`} style={{
                      display: 'flex', background: lineColor(part.type),
                      borderBottom: '1px solid rgba(128,128,128,0.08)',
                    }}>
                      <span style={{ width: 24, textAlign: 'center', color: lineTextColor(part.type), fontSize: 13, fontFamily: 'monospace', padding: '4px 0', flexShrink: 0, fontWeight: 700 }}>
                        {linePrefix(part.type)}
                      </span>
                      <pre style={{ margin: 0, padding: '4px 12px', fontSize: 13, fontFamily: 'monospace', color: 'var(--text)', flex: 1, overflow: 'auto' }}>
                        {line || ' '}
                      </pre>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
