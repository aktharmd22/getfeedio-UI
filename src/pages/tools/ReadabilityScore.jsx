import React, { useState, useCallback } from 'react'
import { Helmet } from 'react-helmet-async'
import { fleschKincaid, gunningFog } from '@/lib/readability'

function debounce(fn, ms) {
  let t
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms) }
}

export default function ReadabilityScore() {
  const [input, setInput] = useState('')
  const [stats, setStats] = useState(null)
  const [fog, setFog] = useState(null)

  const analyse = useCallback(debounce((text) => {
    if (!text.trim()) { setStats(null); setFog(null); return }
    setStats(fleschKincaid(text))
    setFog(gunningFog(text).toFixed(1))
  }, 300), [])

  const handleChange = (e) => {
    setInput(e.target.value)
    analyse(e.target.value)
  }

  const scoreColor = stats ? (
    stats.score >= 70 ? 'var(--success)' :
    stats.score >= 50 ? 'var(--warning)' : 'var(--danger)'
  ) : 'var(--text-3)'

  return (
    <>
      <Helmet>
        <title>Free Readability Score Checker — Flesch-Kincaid Online | GetFeedio</title>
        <meta name="description" content="Check readability score of any text instantly. Get Flesch-Kincaid reading ease, grade level, and Gunning Fog index. Free online readability checker." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 800 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Readability Score Checker</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Paste your text to get Flesch-Kincaid reading ease and Gunning Fog index instantly.</p>

          <textarea
            value={input}
            onChange={handleChange}
            rows={10}
            placeholder="Paste or type your text here..."
            style={{
              width: '100%', boxSizing: 'border-box',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '14px 16px',
              color: 'var(--text)', fontSize: 15, lineHeight: 1.6,
              resize: 'vertical', fontFamily: 'inherit', outline: 'none',
            }}
          />

          {stats && (
            <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Score hero */}
              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 12,
              }}>
                {[
                  { label: 'Readability Score', value: stats.score, color: scoreColor, big: true },
                  { label: 'Grade Level', value: stats.grade, color: 'var(--text)' },
                  { label: 'Gunning Fog', value: fog, color: 'var(--text)' },
                ].map(c => (
                  <div key={c.label} style={{
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)', padding: '20px 16px', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: c.big ? 48 : 32, fontWeight: 800, color: c.color, lineHeight: 1 }}>{c.value}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 6 }}>{c.label}</div>
                  </div>
                ))}
              </div>

              {/* Reading level */}
              <div style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '14px 18px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8,
              }}>
                <span style={{ color: 'var(--text-2)', fontSize: 14 }}>Reading Level</span>
                <span style={{ fontWeight: 600, color: scoreColor, fontSize: 15 }}>{stats.level}</span>
              </div>

              {/* Score bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>
                  <span>Very Hard</span><span>Standard</span><span>Very Easy</span>
                </div>
                <div style={{ height: 8, background: 'var(--surface-2)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${stats.score}%`, background: scoreColor, borderRadius: 4, transition: 'width 400ms' }} />
                </div>
              </div>

              {/* Stats row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))', gap: 10 }}>
                {[
                  ['Words', stats.words],
                  ['Sentences', stats.sentences],
                  ['Syllables', stats.syllables],
                  ['Avg Words/Sentence', stats.avgWordsPerSentence],
                  ['Avg Syllables/Word', stats.avgSyllablesPerWord],
                ].map(([label, val]) => (
                  <div key={label} style={{
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '10px 14px',
                  }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>{val}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!stats && (
            <div style={{ marginTop: 24, padding: '32px', textAlign: 'center', color: 'var(--text-3)', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
              Start typing or paste text above to see readability scores
            </div>
          )}
        </div>
      </div>
    </>
  )
}
