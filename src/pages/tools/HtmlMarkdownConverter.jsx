import React, { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check } from 'lucide-react'
import TurndownService from 'turndown'
import { marked } from 'marked'

export default function HtmlMarkdownConverter() {
  const [mode, setMode] = useState('html2md')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    setInput(''); setOutput(''); setError('')
  }, [mode])

  useEffect(() => {
    if (!input.trim()) { setOutput(''); return }
    const t = setTimeout(() => {
      try {
        if (mode === 'html2md') {
          const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' })
          setOutput(td.turndown(input))
        } else {
          setOutput(marked.parse(input))
        }
        setError('')
      } catch (e) {
        setError(e.message)
      }
    }, 400)
    return () => clearTimeout(t)
  }, [input, mode])

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const download = () => {
    const ext = mode === 'html2md' ? 'md' : 'html'
    const blob = new Blob([output], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `converted.${ext}`
    a.click()
  }

  return (
    <>
      <Helmet>
        <title>Free HTML to Markdown Converter — Convert Markdown to HTML | GetFeedio</title>
        <meta name="description" content="Convert HTML to Markdown and Markdown to HTML instantly. Live preview. Free online HTML Markdown converter tool." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 960 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>HTML ↔ Markdown Converter</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Convert between HTML and Markdown with live preview. Powered by Turndown and Marked.</p>

          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 4, background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: 4 }}>
              {[['html2md','HTML → Markdown'],['md2html','Markdown → HTML']].map(([k,l]) => (
                <button key={k} onClick={() => setMode(k)} style={{
                  padding: '7px 16px', borderRadius: 'calc(var(--radius) - 2px)',
                  border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                  background: mode === k ? 'var(--surface)' : 'transparent',
                  color: mode === k ? 'var(--text)' : 'var(--text-3)',
                  boxShadow: mode === k ? '0 1px 4px rgba(0,0,0,0.15)' : 'none',
                }}>{l}</button>
              ))}
            </div>
            {mode === 'md2html' && (
              <button onClick={() => setShowPreview(!showPreview)} style={{
                background: showPreview ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${showPreview ? 'var(--brand)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)', padding: '7px 14px',
                fontSize: 13, color: showPreview ? 'var(--brand)' : 'var(--text-2)', cursor: 'pointer',
              }}>
                {showPreview ? 'Hide preview' : 'Show preview'}
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: showPreview ? '1fr 1fr 1fr' : '1fr 1fr', gap: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{mode === 'html2md' ? 'HTML Input' : 'Markdown Input'}</div>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                rows={20}
                placeholder={mode === 'html2md' ? '<h1>Hello</h1>\n<p>World</p>' : '# Hello\n\nWorld'}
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{mode === 'html2md' ? 'Markdown Output' : 'HTML Output'}</span>
                {output && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={copy} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '3px 10px', fontSize: 11, color: 'var(--text-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                      {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                    </button>
                    <button onClick={download} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '3px 10px', fontSize: 11, color: 'var(--text-3)', cursor: 'pointer' }}>Download</button>
                  </div>
                )}
              </div>
              <div style={{
                background: 'var(--surface-2)', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)', padding: '12px',
                minHeight: 400, fontFamily: 'monospace', fontSize: 13,
                color: error ? 'var(--danger)' : 'var(--text)',
                whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.5,
              }}>
                {error || output || <span style={{ color: 'var(--text-3)' }}>Output appears here</span>}
              </div>
            </div>
            {showPreview && mode === 'md2html' && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Rendered Preview</div>
                <div
                  style={{
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '16px',
                    minHeight: 400, color: 'var(--text)', lineHeight: 1.7,
                    overflowY: 'auto',
                  }}
                  dangerouslySetInnerHTML={{ __html: output }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
