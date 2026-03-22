import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check } from 'lucide-react'

// Extractive summarization: score sentences by word frequency
function summarize(text, sentenceCount = 3) {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || []
  if (sentences.length <= sentenceCount) return sentences.join(' ')

  const words = text.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(Boolean)
  const stopWords = new Set(['the','a','an','and','or','but','in','on','at','to','for','of','with','by','from','is','are','was','were','be','been','being','have','has','had','do','does','did','will','would','could','should','may','might','this','that','these','those','it','its','we','they','you','i','he','she','as','if','then','than','so','but','not'])
  const freq = {}
  for (const w of words) {
    if (!stopWords.has(w)) freq[w] = (freq[w] || 0) + 1
  }

  const scored = sentences.map((s, i) => {
    const sw = s.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(Boolean)
    const score = sw.reduce((sum, w) => sum + (freq[w] || 0), 0) / (sw.length || 1)
    return { sentence: s.trim(), score, index: i }
  })

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, sentenceCount)
    .sort((a, b) => a.index - b.index)
    .map(s => s.sentence)
    .join(' ')
}

export default function TextSummarizer() {
  const [input, setInput] = useState('')
  const [count, setCount] = useState(3)
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  const handleSummarize = () => {
    if (!input.trim()) return
    setOutput(summarize(input, count))
  }

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const inputWords = input.trim().split(/\s+/).filter(Boolean).length
  const outputWords = output.trim().split(/\s+/).filter(Boolean).length
  const reduction = inputWords > 0 && output ? Math.round((1 - outputWords / inputWords) * 100) : 0

  return (
    <>
      <Helmet>
        <title>Free Text Summarizer — Summarize Long Text Online | GetFeedio</title>
        <meta name="description" content="Summarize any long text into key sentences automatically. Extractive summarization algorithm. Free online text summarizer, no signup required." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 860 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Text Summarizer</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Extract the most important sentences from any text automatically using keyword frequency analysis.</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Original Text</span>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{inputWords} words</span>
              </div>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                rows={16}
                placeholder="Paste the text you want to summarize here..."
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '12px',
                  color: 'var(--text)', fontSize: 14, lineHeight: 1.6,
                  resize: 'vertical', outline: 'none', fontFamily: 'inherit',
                }}
              />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Summary</span>
                {output && <span style={{ fontSize: 12, color: 'var(--success)' }}>↓ {reduction}% shorter</span>}
              </div>
              <div style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '12px',
                minHeight: 320, fontSize: 14, color: 'var(--text)', lineHeight: 1.7,
              }}>
                {output || <span style={{ color: 'var(--text-3)' }}>Summary will appear here</span>}
              </div>
              {output && (
                <button onClick={copy} style={{
                  marginTop: 8, background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '8px 14px',
                  fontSize: 13, color: 'var(--text-2)', cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                }}>
                  {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy summary</>}
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label style={{ fontSize: 13, color: 'var(--text-2)' }}>Sentences:</label>
              {[2,3,4,5,6].map(n => (
                <button key={n} onClick={() => setCount(n)} style={{
                  background: count === n ? 'var(--brand-dim)' : 'var(--surface-2)',
                  border: `1px solid ${count === n ? 'var(--brand)' : 'var(--border)'}`,
                  borderRadius: 8, padding: '5px 12px',
                  color: count === n ? 'var(--brand)' : 'var(--text-3)',
                  fontSize: 13, cursor: 'pointer',
                }}>{n}</button>
              ))}
            </div>
            <button
              onClick={handleSummarize}
              disabled={!input.trim()}
              style={{
                background: input.trim() ? 'var(--brand)' : 'var(--surface-2)',
                border: 'none', borderRadius: 'var(--radius)',
                padding: '10px 24px', color: input.trim() ? '#fff' : 'var(--text-3)',
                fontSize: 14, fontWeight: 600, cursor: input.trim() ? 'pointer' : 'default',
              }}
            >
              Summarize
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
