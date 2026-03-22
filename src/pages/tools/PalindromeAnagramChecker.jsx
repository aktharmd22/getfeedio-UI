import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'

const isPalindrome = (s) => {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '')
  return clean.length > 0 && clean === clean.split('').reverse().join('')
}

const isAnagram = (a, b) => {
  const sort = s => s.toLowerCase().replace(/[^a-z]/g, '').split('').sort().join('')
  return a.trim().length > 0 && b.trim().length > 0 && sort(a) === sort(b)
}

const generateAnagrams = (word) => {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '')
  if (!clean) return []
  if (clean.length > 7) return null
  const permute = (arr) => {
    if (arr.length <= 1) return [arr]
    return arr.flatMap((v, i) =>
      permute([...arr.slice(0, i), ...arr.slice(i + 1)]).map(p => [v, ...p])
    )
  }
  return [...new Set(permute(clean.split('')).map(p => p.join('')))]
}

const FAMOUS = [
  'racecar', 'level', 'madam', 'civic', 'radar', 'noon', 'refer',
  'A man a plan a canal Panama', 'Never odd or even', 'Was it a car or a cat I saw',
]

export default function PalindromeAnagramChecker() {
  const [tab, setTab] = useState('palindrome')
  const [palInput, setPalInput] = useState('')
  const [ana1, setAna1] = useState('')
  const [ana2, setAna2] = useState('')
  const [genInput, setGenInput] = useState('')
  const [anagrams, setAnagrams] = useState(null)
  const [tooLong, setTooLong] = useState(false)

  const palResult = palInput.trim() ? isPalindrome(palInput) : null
  const anaResult = ana1.trim() && ana2.trim() ? isAnagram(ana1, ana2) : null

  const handleGenerate = () => {
    const result = generateAnagrams(genInput)
    if (result === null) { setTooLong(true); setAnagrams(null) }
    else { setTooLong(false); setAnagrams(result) }
  }

  const TABS = [
    { key: 'palindrome', label: 'Palindrome' },
    { key: 'anagram', label: 'Anagram Checker' },
    { key: 'generate', label: 'Anagram Generator' },
  ]

  return (
    <>
      <Helmet>
        <title>Free Palindrome & Anagram Checker Online | GetFeedio</title>
        <meta name="description" content="Check if a word is a palindrome. Find anagrams, check if two words are anagrams, and generate all anagram combinations. Free online tool." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 720 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Palindrome & Anagram Checker</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Check palindromes, verify anagrams, and generate all anagram combinations.</p>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: 4 }}>
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} style={{
                flex: 1, padding: '8px 12px', borderRadius: 'calc(var(--radius) - 2px)',
                border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                background: tab === t.key ? 'var(--surface)' : 'transparent',
                color: tab === t.key ? 'var(--text)' : 'var(--text-3)',
                boxShadow: tab === t.key ? '0 1px 4px rgba(0,0,0,0.15)' : 'none',
              }}>
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'palindrome' && (
            <div>
              <input
                value={palInput}
                onChange={e => setPalInput(e.target.value)}
                placeholder="Enter a word or phrase..."
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '12px 16px',
                  color: 'var(--text)', fontSize: 16, outline: 'none', marginBottom: 16,
                }}
              />
              {palResult !== null && (
                <div style={{
                  padding: '20px', borderRadius: 'var(--radius-lg)',
                  background: palResult ? 'var(--success-bg)' : 'var(--danger-bg)',
                  border: `1px solid ${palResult ? 'var(--success)' : 'var(--danger)'}`,
                  textAlign: 'center', marginBottom: 24,
                }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{palResult ? '✓' : '✗'}</div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: palResult ? 'var(--success)' : 'var(--danger)' }}>
                    "{palInput}" is {palResult ? '' : 'not '}a palindrome
                  </div>
                </div>
              )}
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-3)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Famous palindromes</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {FAMOUS.map(p => (
                    <button key={p} onClick={() => setPalInput(p)} style={{
                      background: 'var(--surface-2)', border: '1px solid var(--border)',
                      borderRadius: 20, padding: '5px 12px', fontSize: 13,
                      color: 'var(--text-2)', cursor: 'pointer',
                    }}>{p}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'anagram' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <input value={ana1} onChange={e => setAna1(e.target.value)} placeholder="First word..." style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px 16px', color: 'var(--text)', fontSize: 15, outline: 'none' }} />
                <input value={ana2} onChange={e => setAna2(e.target.value)} placeholder="Second word..." style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px 16px', color: 'var(--text)', fontSize: 15, outline: 'none' }} />
              </div>
              {anaResult !== null && (
                <div style={{
                  padding: '20px', borderRadius: 'var(--radius-lg)', textAlign: 'center',
                  background: anaResult ? 'var(--success-bg)' : 'var(--danger-bg)',
                  border: `1px solid ${anaResult ? 'var(--success)' : 'var(--danger)'}`,
                }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{anaResult ? '✓' : '✗'}</div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: anaResult ? 'var(--success)' : 'var(--danger)' }}>
                    {anaResult ? `"${ana1}" and "${ana2}" are anagrams!` : `"${ana1}" and "${ana2}" are NOT anagrams`}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'generate' && (
            <div>
              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                <input
                  value={genInput}
                  onChange={e => { setGenInput(e.target.value); setAnagrams(null); setTooLong(false) }}
                  placeholder="Enter a word (max 7 letters)..."
                  maxLength={7}
                  style={{
                    flex: 1, background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '12px 16px',
                    color: 'var(--text)', fontSize: 15, outline: 'none',
                  }}
                />
                <button onClick={handleGenerate} style={{
                  background: 'var(--brand)', border: 'none', borderRadius: 'var(--radius)',
                  padding: '12px 20px', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                }}>Generate</button>
              </div>
              {tooLong && <div style={{ color: 'var(--warning)', fontSize: 14, marginBottom: 12 }}>Word too long — limit is 7 characters to avoid browser freeze.</div>}
              {anagrams && (
                <div>
                  <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 12 }}>{anagrams.length} anagram{anagrams.length !== 1 ? 's' : ''} found</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {anagrams.map(a => (
                      <span key={a} style={{
                        background: 'var(--surface-2)', border: '1px solid var(--border)',
                        borderRadius: 8, padding: '5px 12px', fontSize: 14, color: 'var(--text)',
                        fontFamily: 'monospace',
                      }}>{a}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
