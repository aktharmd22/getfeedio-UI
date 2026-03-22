import React, { useState, useEffect, useRef } from 'react'
import { Helmet } from 'react-helmet-async'
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react'

const MODES = [
  { key: 'work', label: 'Focus', duration: 25, color: 'var(--brand)' },
  { key: 'short', label: 'Short Break', duration: 5, color: 'var(--success)' },
  { key: 'long', label: 'Long Break', duration: 15, color: '#a855f7' },
]

function beep() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.value = 800
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.setValueAtTime(0, ctx.currentTime + 0.6)
    osc.start(); osc.stop(ctx.currentTime + 0.6)
  } catch {}
}

export default function PomodoroTimer() {
  const [modeIdx, setModeIdx] = useState(0)
  const [seconds, setSeconds] = useState(MODES[0].duration * 60)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const [workMinutes, setWorkMinutes] = useState(25)
  const [shortMinutes, setShortMinutes] = useState(5)
  const [longMinutes, setLongMinutes] = useState(15)
  const timerRef = useRef(null)

  const durations = [workMinutes, shortMinutes, longMinutes]
  const mode = MODES[modeIdx]
  const total = durations[modeIdx] * 60
  const progress = 1 - seconds / total

  useEffect(() => {
    if (running) {
      timerRef.current = setInterval(() => {
        setSeconds(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current)
            setRunning(false)
            beep()
            if (modeIdx === 0) setSessions(s => s + 1)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [running, modeIdx])

  const switchMode = (idx) => {
    clearInterval(timerRef.current)
    setRunning(false)
    setModeIdx(idx)
    setSeconds(durations[idx] * 60)
  }

  const reset = () => {
    clearInterval(timerRef.current)
    setRunning(false)
    setSeconds(durations[modeIdx] * 60)
  }

  const skip = () => {
    const next = (modeIdx + 1) % 3
    switchMode(next)
  }

  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  const timeStr = `${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`

  const circumference = 2 * Math.PI * 110
  const strokeDash = circumference * (1 - progress)

  return (
    <>
      <Helmet>
        <title>Free Pomodoro Timer — Online Focus Timer | GetFeedio</title>
        <meta name="description" content="Pomodoro technique timer online. 25-minute focus sessions with short and long breaks. Customizable intervals. Free browser-based pomodoro timer." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 560, textAlign: 'center' }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Pomodoro Timer</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Stay focused with the Pomodoro technique. 25 minutes work + 5 minutes break.</p>

          {/* Mode tabs */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 40 }}>
            {MODES.map((m, i) => (
              <button key={m.key} onClick={() => switchMode(i)} style={{
                padding: '8px 18px', borderRadius: 20,
                border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                background: modeIdx === i ? m.color : 'var(--surface-2)',
                color: modeIdx === i ? '#fff' : 'var(--text-3)',
              }}>{m.label}</button>
            ))}
          </div>

          {/* Circle timer */}
          <div style={{ position: 'relative', width: 260, height: 260, margin: '0 auto 32px' }}>
            <svg width="260" height="260" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="130" cy="130" r="110" fill="none" stroke="var(--surface-2)" strokeWidth="8" />
              <circle
                cx="130" cy="130" r="110" fill="none"
                stroke={mode.color} strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDash}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{ fontSize: 56, fontWeight: 900, fontVariantNumeric: 'tabular-nums', color: 'var(--text)', letterSpacing: '-0.02em' }}>
                {timeStr}
              </div>
              <div style={{ fontSize: 14, color: mode.color, fontWeight: 600, marginTop: 4 }}>{mode.label}</div>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 24 }}>
            <button onClick={reset} style={{
              width: 48, height: 48, borderRadius: '50%',
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              color: 'var(--text-2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}><RotateCcw size={18} /></button>
            <button onClick={() => setRunning(!running)} style={{
              width: 72, height: 72, borderRadius: '50%',
              background: mode.color, border: 'none',
              color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, boxShadow: `0 4px 20px ${mode.color}60`,
            }}>
              {running ? <Pause size={28} fill="#fff" /> : <Play size={28} fill="#fff" />}
            </button>
            <button onClick={skip} style={{
              width: 48, height: 48, borderRadius: '50%',
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              color: 'var(--text-2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}><SkipForward size={18} /></button>
          </div>

          <div style={{ fontSize: 14, color: 'var(--text-3)', marginBottom: 24 }}>
            Sessions completed today: <strong style={{ color: 'var(--text)' }}>{sessions}</strong>
          </div>

          {/* Custom durations */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px', textAlign: 'left' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-3)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Custom durations (minutes)</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              {[
                { label: 'Focus', val: workMinutes, set: (v) => { setWorkMinutes(v); if (modeIdx === 0) setSeconds(v * 60) } },
                { label: 'Short Break', val: shortMinutes, set: (v) => { setShortMinutes(v); if (modeIdx === 1) setSeconds(v * 60) } },
                { label: 'Long Break', val: longMinutes, set: (v) => { setLongMinutes(v); if (modeIdx === 2) setSeconds(v * 60) } },
              ].map(f => (
                <div key={f.label}>
                  <label style={{ display: 'block', fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>{f.label}</label>
                  <input type="number" value={f.val} min="1" max="90"
                    onChange={e => { if (!running) f.set(parseInt(e.target.value) || 1) }}
                    style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '7px 10px', color: 'var(--text)', fontSize: 14, outline: 'none', textAlign: 'center' }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
