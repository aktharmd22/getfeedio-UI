import React, { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { Eye, EyeOff } from 'lucide-react'

// Fallback strength calculation if zxcvbn is not loaded
function simpleStrength(password) {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[a-z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  return Math.min(4, Math.floor(score / 1.5))
}

const STRENGTH_LABELS = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong']
const STRENGTH_COLORS = ['var(--danger)', '#ef4444', 'var(--warning)', 'var(--success)', '#16a34a']

export default function PasswordStrengthChecker() {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [zxcvbnReady, setZxcvbnReady] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    const check = setInterval(() => {
      if (window.zxcvbn) { setZxcvbnReady(true); clearInterval(check) }
    }, 200)
    return () => clearInterval(check)
  }, [])

  useEffect(() => {
    if (!password) { setResult(null); return }
    if (zxcvbnReady && window.zxcvbn) {
      const r = window.zxcvbn(password)
      setResult({
        score: r.score,
        crackTime: r.crack_times_display.offline_slow_hashing_1e4_per_second,
        suggestions: r.feedback.suggestions,
        warning: r.feedback.warning,
      })
    } else {
      setResult({ score: simpleStrength(password), crackTime: null, suggestions: [], warning: '' })
    }
  }, [password, zxcvbnReady])

  const checks = [
    { label: 'At least 8 characters', pass: password.length >= 8 },
    { label: 'At least 12 characters', pass: password.length >= 12 },
    { label: 'Uppercase letter (A-Z)', pass: /[A-Z]/.test(password) },
    { label: 'Lowercase letter (a-z)', pass: /[a-z]/.test(password) },
    { label: 'Number (0-9)', pass: /[0-9]/.test(password) },
    { label: 'Special character (!@#$...)', pass: /[^A-Za-z0-9]/.test(password) },
  ]

  return (
    <>
      <Helmet>
        <title>Free Password Strength Checker — How Strong is Your Password? | GetFeedio</title>
        <meta name="description" content="Check password strength instantly. Get crack time estimate, security tips, and requirement checklist. Free password strength analyzer powered by zxcvbn." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 640 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Password Strength Checker</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Check how strong your password is. Get crack time estimates and improvement suggestions.</p>

          <div style={{ position: 'relative', marginBottom: 16 }}>
            <input
              type={show ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter a password to check..."
              style={{
                width: '100%', boxSizing: 'border-box',
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '13px 44px 13px 16px',
                color: 'var(--text)', fontSize: 16, fontFamily: 'monospace', outline: 'none',
              }}
            />
            <button onClick={() => setShow(!show)} style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer',
              display: 'flex', alignItems: 'center',
            }}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Strength bar */}
          {password && result && (
            <>
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: STRENGTH_COLORS[result.score] }}>
                    {STRENGTH_LABELS[result.score]}
                  </span>
                  {result.crackTime && (
                    <span style={{ fontSize: 13, color: 'var(--text-3)' }}>Crack time: {result.crackTime}</span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[0,1,2,3,4].map(i => (
                    <div key={i} style={{
                      flex: 1, height: 6, borderRadius: 3,
                      background: i <= result.score ? STRENGTH_COLORS[result.score] : 'var(--surface-2)',
                      transition: 'background 300ms',
                    }} />
                  ))}
                </div>
              </div>

              {/* Checks */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px', marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-3)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Requirements</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {checks.map(c => (
                    <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                      <span style={{ color: c.pass ? 'var(--success)' : 'var(--text-3)', fontSize: 16 }}>{c.pass ? '✓' : '○'}</span>
                      <span style={{ color: c.pass ? 'var(--text)' : 'var(--text-3)' }}>{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggestions */}
              {(result.warning || result.suggestions.length > 0) && (
                <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px 16px', fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6 }}>
                  {result.warning && <div style={{ color: 'var(--warning)', fontWeight: 600, marginBottom: 6 }}>{result.warning}</div>}
                  {result.suggestions.map((s, i) => <div key={i}>• {s}</div>)}
                </div>
              )}
            </>
          )}

          <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', fontSize: 13, color: 'var(--text-3)' }}>
            Your password is never sent to any server. All analysis runs 100% in your browser.
          </div>
        </div>
      </div>
    </>
  )
}
