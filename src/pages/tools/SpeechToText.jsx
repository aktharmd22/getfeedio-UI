import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useSpeechToText } from '@/hooks/useWebSpeech'
import { Mic, MicOff, Copy, Download, Trash2 } from 'lucide-react'

export default function SpeechToText() {
  const [transcript, setTranscript] = useState('')
  const [interim, setInterim] = useState('')
  const [lang, setLang] = useState('en-IN')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const { start, stop, listening } = useSpeechToText({
    onResult: (text, isFinal) => {
      if (isFinal) { setTranscript(prev => prev + text + ' '); setInterim('') }
      else setInterim(text)
    },
    onError: (err) => setError(err === 'not-allowed' ? 'Microphone access denied.' : `Error: ${err}`),
  })

  const toggle = () => {
    setError('')
    if (listening) stop()
    else start()
  }

  const copy = () => {
    navigator.clipboard.writeText(transcript)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const download = () => {
    const blob = new Blob([transcript], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'transcript.txt'
    a.click()
  }

  return (
    <>
      <Helmet>
        <title>Free Speech to Text — Voice Transcription Online | GetFeedio</title>
        <meta name="description" content="Convert speech to text in your browser for free. Real-time voice transcription. No account needed. Works in Chrome and Edge." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 760 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Speech to Text</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Real-time voice transcription using your browser's speech recognition. Works in Chrome and Edge.</p>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 24 }}>
            {/* Mic button */}
            <button
              onClick={toggle}
              style={{
                width: 80, height: 80, borderRadius: '50%', border: 'none',
                background: listening ? 'var(--danger)' : 'var(--brand)',
                color: '#fff', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: listening ? '0 0 0 8px rgba(220,38,38,0.2), 0 0 0 16px rgba(220,38,38,0.1)' : '0 4px 20px rgba(46,126,239,0.4)',
                transition: 'all 300ms',
                flexShrink: 0,
              }}
            >
              {listening ? <MicOff size={28} /> : <Mic size={28} />}
            </button>

            <div>
              <div style={{ fontWeight: 600, fontSize: 15, color: listening ? 'var(--success)' : 'var(--text-2)' }}>
                {listening ? '● Listening...' : 'Click mic to start'}
              </div>
              <div style={{ marginTop: 8 }}>
                <select
                  value={lang}
                  onChange={e => setLang(e.target.value)}
                  style={{
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '6px 10px',
                    color: 'var(--text)', fontSize: 13, outline: 'none',
                  }}
                >
                  <option value="en-IN">English (India)</option>
                  <option value="en-US">English (US)</option>
                  <option value="en-GB">English (UK)</option>
                  <option value="hi-IN">Hindi</option>
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div style={{ padding: '10px 14px', background: 'var(--danger-bg)', border: '1px solid var(--danger)', borderRadius: 'var(--radius)', color: 'var(--danger)', fontSize: 14, marginBottom: 16 }}>
              {error}
            </div>
          )}

          {/* Transcript area */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '16px',
            minHeight: 200, marginBottom: 16,
          }}>
            <span style={{ color: 'var(--text)', fontSize: 15, lineHeight: 1.7 }}>
              {transcript}
            </span>
            {interim && (
              <span style={{ color: 'var(--text-3)', fontStyle: 'italic', fontSize: 15 }}>
                {interim}
              </span>
            )}
            {!transcript && !interim && (
              <span style={{ color: 'var(--text-3)', fontSize: 14 }}>
                Your transcribed text will appear here...
              </span>
            )}
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button onClick={copy} disabled={!transcript} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              padding: '8px 16px', fontSize: 13, color: 'var(--text-2)', cursor: transcript ? 'pointer' : 'default',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <Copy size={13} /> {copied ? 'Copied!' : 'Copy'}
            </button>
            <button onClick={download} disabled={!transcript} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              padding: '8px 16px', fontSize: 13, color: 'var(--text-2)', cursor: transcript ? 'pointer' : 'default',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <Download size={13} /> Download .txt
            </button>
            <button onClick={() => { setTranscript(''); setInterim('') }} disabled={!transcript} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              padding: '8px 16px', fontSize: 13, color: 'var(--text-3)', cursor: transcript ? 'pointer' : 'default',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <Trash2 size={13} /> Clear
            </button>
          </div>

          <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', fontSize: 13, color: 'var(--text-3)' }}>
            Works in Chrome and Edge. Firefox is not supported. Microphone permission required.
          </div>
        </div>
      </div>
    </>
  )
}
