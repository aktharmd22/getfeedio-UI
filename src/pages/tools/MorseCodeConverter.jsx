import React, { useState, useRef } from 'react'
import { Helmet } from 'react-helmet-async'
import { Volume2, VolumeX, Copy, ArrowLeftRight } from 'lucide-react'

const MORSE = {
  a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',
  i:'..',j:'.---',k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',
  q:'--.-',r:'.-.',s:'...',t:'-',u:'..-',v:'...-',w:'.--',x:'-..-',
  y:'-.--',z:'--..',
  '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-',
  '5':'.....','6':'-....','7':'--...','8':'---..','9':'----.',
  ' ': '/'
}
const REVERSE_MORSE = Object.fromEntries(Object.entries(MORSE).map(([k,v]) => [v,k]))

const textToMorse = (t) =>
  t.toLowerCase().split('').map(c => MORSE[c] || '').filter(Boolean).join(' ')

const morseToText = (m) =>
  m.trim().split(' / ').map(word =>
    word.split(' ').map(code => REVERSE_MORSE[code] || '?').join('')
  ).join(' ')

function beep(ctx, start, duration, freq = 600) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.connect(gain); gain.connect(ctx.destination)
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.3, start)
  gain.gain.setValueAtTime(0, start + duration - 0.01)
  osc.start(start); osc.stop(start + duration)
}

export default function MorseCodeConverter() {
  const [mode, setMode] = useState('encode') // encode | decode
  const [text, setText] = useState('')
  const [morse, setMorse] = useState('')
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [copied, setCopied] = useState(false)
  const ctxRef = useRef(null)

  const handleTextChange = (val) => {
    setText(val)
    setMorse(textToMorse(val))
  }

  const handleMorseChange = (val) => {
    setMorse(val)
    setText(morseToText(val))
  }

  const playMorse = async () => {
    if (playing) {
      ctxRef.current?.close()
      setPlaying(false)
      return
    }
    const ctx = new AudioContext()
    ctxRef.current = ctx
    setPlaying(true)
    const dotMs = 120 / speed
    let t = ctx.currentTime + 0.1
    const morseStr = mode === 'encode' ? morse : text
    for (const char of morseStr) {
      if (char === '.') { beep(ctx, t, dotMs / 1000); t += dotMs * 2 / 1000 }
      else if (char === '-') { beep(ctx, t, dotMs * 3 / 1000); t += dotMs * 4 / 1000 }
      else if (char === ' ') { t += dotMs * 3 / 1000 }
      else if (char === '/') { t += dotMs * 7 / 1000 }
    }
    setTimeout(() => setPlaying(false), (t - ctx.currentTime) * 1000 + 200)
  }

  const copy = (val) => {
    navigator.clipboard.writeText(val)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const currentMorse = mode === 'encode' ? morse : text
  const currentText = mode === 'encode' ? text : morse

  return (
    <>
      <Helmet>
        <title>Free Morse Code Converter — Text to Morse with Audio | GetFeedio</title>
        <meta name="description" content="Convert text to Morse code and back. Play Morse code as audio beeps in your browser. Free online Morse code translator." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 760 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Morse Code Converter</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Convert text to Morse code and play it as audio beeps in your browser.</p>

          <div style={{ display: 'flex', gap: 8, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => setMode(mode === 'encode' ? 'decode' : 'encode')} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 16px',
              color: 'var(--text-2)', fontSize: 13, cursor: 'pointer',
            }}>
              <ArrowLeftRight size={14} />
              {mode === 'encode' ? 'Text → Morse' : 'Morse → Text'} (Switch)
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
              <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Speed:</span>
              {[0.5, 1, 1.5, 2].map(s => (
                <button key={s} onClick={() => setSpeed(s)} style={{
                  background: speed === s ? 'var(--brand-dim)' : 'var(--surface-2)',
                  border: `1px solid ${speed === s ? 'var(--brand)' : 'var(--border)'}`,
                  borderRadius: 8, padding: '4px 10px',
                  color: speed === s ? 'var(--brand)' : 'var(--text-3)',
                  fontSize: 12, cursor: 'pointer',
                }}>{s}×</button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{mode === 'encode' ? 'Text' : 'Morse Code'}</div>
              <textarea
                value={mode === 'encode' ? text : morse}
                onChange={e => mode === 'encode' ? handleTextChange(e.target.value) : handleMorseChange(e.target.value)}
                rows={8}
                placeholder={mode === 'encode' ? 'Type text here...' : '. - . / . - .'}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '12px',
                  color: 'var(--text)', fontSize: 14, lineHeight: 1.6,
                  resize: 'vertical', fontFamily: mode === 'decode' ? 'monospace' : 'inherit',
                  outline: 'none',
                }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>{mode === 'encode' ? 'Morse Code' : 'Text'}</div>
              <div style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '12px',
                minHeight: 180, fontFamily: 'monospace', fontSize: 16,
                color: 'var(--text)', lineHeight: 1.8, wordBreak: 'break-all',
                letterSpacing: '0.05em',
              }}>
                {mode === 'encode' ? morse : text || <span style={{ color: 'var(--text-3)' }}>Output appears here</span>}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button onClick={playMorse} style={{
              background: playing ? 'var(--danger)' : 'var(--brand)',
              border: 'none', borderRadius: 'var(--radius)',
              padding: '10px 20px', color: '#fff', fontSize: 14, fontWeight: 600,
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
            }}>
              {playing ? <><VolumeX size={15} /> Stop</> : <><Volume2 size={15} /> Play Morse</>}
            </button>
            <button onClick={() => copy(mode === 'encode' ? morse : text)} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '10px 16px',
              color: 'var(--text-2)', fontSize: 13, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <Copy size={13} /> {copied ? 'Copied!' : 'Copy output'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
