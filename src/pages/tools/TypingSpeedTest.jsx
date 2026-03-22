import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Helmet } from 'react-helmet-async'
import { RefreshCw } from 'lucide-react'

const PARAGRAPHS = [
  "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump.",
  "Technology is best when it brings people together. The internet has changed how we communicate and share information with each other every day.",
  "A journey of a thousand miles begins with a single step. The secret of getting ahead is getting started. Never give up on something you truly believe in.",
  "Coding is not just about writing programs. It is about solving problems creatively. Every bug you fix makes you a better programmer than before.",
  "The best way to predict the future is to create it. Innovation distinguishes between a leader and a follower. Stay hungry and stay foolish always.",
  "Reading books is to the mind what exercise is to the body. Knowledge is power but only if you apply it in your daily life consistently.",
  "Success is not the key to happiness. Happiness is the key to success. If you love what you are doing you will be successful in life.",
  "The only way to do great work is to love what you do. Find what you love and let it kill you. Pursue your passion with relentless dedication.",
]

const DURATION = 60

export default function TypingSpeedTest() {
  const [paragraph, setParagraph] = useState(() => PARAGRAPHS[Math.floor(Math.random() * PARAGRAPHS.length)])
  const [typed, setTyped] = useState('')
  const [started, setStarted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(DURATION)
  const [finished, setFinished] = useState(false)
  const [wpm, setWpm] = useState(0)
  const [accuracy, setAccuracy] = useState(100)
  const [errors, setErrors] = useState(0)
  const inputRef = useRef(null)
  const timerRef = useRef(null)
  const startTimeRef = useRef(null)

  const calcStats = useCallback((typedText) => {
    const words = typedText.trim().split(/\s+/).filter(Boolean)
    const elapsed = (Date.now() - startTimeRef.current) / 1000
    const currentWpm = elapsed > 0 ? Math.round((words.length / elapsed) * 60) : 0
    let correct = 0, errs = 0
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === paragraph[i]) correct++
      else errs++
    }
    const acc = typedText.length > 0 ? Math.round((correct / typedText.length) * 100) : 100
    return { wpm: currentWpm, accuracy: acc, errors: errs }
  }, [paragraph])

  useEffect(() => {
    if (started && !finished) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current)
            setFinished(true)
            const stats = calcStats(typed)
            setWpm(stats.wpm)
            setAccuracy(stats.accuracy)
            setErrors(stats.errors)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [started, finished])

  const handleInput = (e) => {
    const val = e.target.value
    if (!started && val.length > 0) {
      setStarted(true)
      startTimeRef.current = Date.now()
    }
    if (finished) return
    setTyped(val)
    const stats = calcStats(val)
    setWpm(stats.wpm)
    setAccuracy(stats.accuracy)
    setErrors(stats.errors)
    if (val.length >= paragraph.length) {
      clearInterval(timerRef.current)
      setFinished(true)
    }
  }

  const reset = () => {
    clearInterval(timerRef.current)
    setParagraph(PARAGRAPHS[Math.floor(Math.random() * PARAGRAPHS.length)])
    setTyped('')
    setStarted(false)
    setTimeLeft(DURATION)
    setFinished(false)
    setWpm(0)
    setAccuracy(100)
    setErrors(0)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const getCharClass = (i) => {
    if (i >= typed.length) return 'var(--text-3)'
    return typed[i] === paragraph[i] ? 'var(--text)' : 'var(--danger)'
  }

  const timerColor = timeLeft <= 10 ? 'var(--danger)' : timeLeft <= 20 ? 'var(--warning)' : 'var(--text)'

  return (
    <>
      <Helmet>
        <title>Free Typing Speed Test — WPM Test Online | GetFeedio</title>
        <meta name="description" content="Test your typing speed online. See WPM, accuracy, and error count. 60-second typing test with random paragraphs. Free, no signup." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 800 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Typing Speed Test</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Type the paragraph below as fast and accurately as possible. Test duration: 60 seconds.</p>

          {!finished ? (
            <>
              {/* Stats row */}
              <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  <span style={{ fontSize: 40, fontWeight: 800, color: timerColor, fontVariantNumeric: 'tabular-nums' }}>{timeLeft}</span>
                  <span style={{ fontSize: 14, color: 'var(--text-3)' }}>sec</span>
                </div>
                <div style={{ width: 1, background: 'var(--border)', alignSelf: 'stretch' }} />
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  <span style={{ fontSize: 40, fontWeight: 800, color: 'var(--brand)', fontVariantNumeric: 'tabular-nums' }}>{wpm}</span>
                  <span style={{ fontSize: 14, color: 'var(--text-3)' }}>WPM</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  <span style={{ fontSize: 40, fontWeight: 800, color: 'var(--success)', fontVariantNumeric: 'tabular-nums' }}>{accuracy}%</span>
                  <span style={{ fontSize: 14, color: 'var(--text-3)' }}>accuracy</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  <span style={{ fontSize: 40, fontWeight: 800, color: errors > 0 ? 'var(--danger)' : 'var(--text-3)', fontVariantNumeric: 'tabular-nums' }}>{errors}</span>
                  <span style={{ fontSize: 14, color: 'var(--text-3)' }}>errors</span>
                </div>
              </div>

              {/* Paragraph display */}
              <div style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '20px',
                fontFamily: 'monospace', fontSize: 16, lineHeight: 1.8,
                marginBottom: 16, userSelect: 'none',
              }}>
                {paragraph.split('').map((char, i) => (
                  <span key={i} style={{
                    color: getCharClass(i),
                    background: i === typed.length ? 'rgba(46,126,239,0.3)' : 'transparent',
                    borderRadius: 2,
                  }}>{char}</span>
                ))}
              </div>

              {/* Hidden input */}
              <textarea
                ref={inputRef}
                value={typed}
                onChange={handleInput}
                autoFocus
                rows={1}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '12px 16px',
                  color: 'var(--text)', fontSize: 15, fontFamily: 'monospace',
                  resize: 'none', outline: 'none',
                }}
                placeholder={!started ? 'Click here and start typing...' : ''}
              />

              <button onClick={reset} style={{
                marginTop: 12, background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '9px 16px',
                color: 'var(--text-2)', fontSize: 13, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <RefreshCw size={13} /> New paragraph
              </button>
            </>
          ) : (
            /* Results screen */
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: 'var(--text-3)', marginBottom: 8 }}>Your Result</div>
              <div style={{ fontSize: 80, fontWeight: 900, color: 'var(--brand)', lineHeight: 1, marginBottom: 8 }}>{wpm}</div>
              <div style={{ fontSize: 20, color: 'var(--text-2)', marginBottom: 32 }}>Words Per Minute</div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
                {[
                  { label: 'Accuracy', value: `${accuracy}%`, color: 'var(--success)' },
                  { label: 'Errors', value: errors, color: errors > 0 ? 'var(--danger)' : 'var(--text-3)' },
                  { label: 'Time', value: `${DURATION - timeLeft}s`, color: 'var(--text)' },
                ].map(c => (
                  <div key={c.label} style={{
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)', padding: '20px',
                  }}>
                    <div style={{ fontSize: 36, fontWeight: 800, color: c.color }}>{c.value}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 4 }}>{c.label}</div>
                  </div>
                ))}
              </div>

              <button onClick={reset} style={{
                background: 'var(--brand)', border: 'none', borderRadius: 'var(--radius)',
                padding: '13px 32px', color: '#fff', fontSize: 15, fontWeight: 600,
                cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
              }}>
                <RefreshCw size={16} /> Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
