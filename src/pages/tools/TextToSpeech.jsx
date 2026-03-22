import React, { useState, useRef } from 'react'
import { Helmet } from 'react-helmet-async'
import { useTextToSpeech } from '@/hooks/useWebSpeech'
import { Play, Square, Download, Loader2 } from 'lucide-react'

const VOICE_OPTIONS = [
  { group: '🇬🇧 British English',   voices: [
    { id: 'Amy',    label: 'Amy — Female' },
    { id: 'Emma',   label: 'Emma — Female' },
    { id: 'Brian',  label: 'Brian — Male' },
    { id: 'Geraint',label: 'Geraint — Male (Welsh)' },
  ]},
  { group: '🇺🇸 American English',  voices: [
    { id: 'Joanna',   label: 'Joanna — Female' },
    { id: 'Salli',    label: 'Salli — Female' },
    { id: 'Kendra',   label: 'Kendra — Female' },
    { id: 'Kimberly', label: 'Kimberly — Female' },
    { id: 'Matthew',  label: 'Matthew — Male' },
    { id: 'Justin',   label: 'Justin — Male' },
    { id: 'Joey',     label: 'Joey — Male' },
  ]},
  { group: '🇦🇺 Australian English', voices: [
    { id: 'Nicole',  label: 'Nicole — Female' },
    { id: 'Russell', label: 'Russell — Male' },
  ]},
  { group: '🇮🇳 Indian English',    voices: [
    { id: 'Raveena', label: 'Raveena — Female' },
    { id: 'Aditi',   label: 'Aditi — Female' },
  ]},
]

export default function TextToSpeech() {
  const [text, setText] = useState('')
  const [selectedVoiceName, setSelectedVoiceName] = useState('')
  const [rate, setRate] = useState(1)
  const [pitch, setPitch] = useState(1)
  const [downloadVoice, setDownloadVoice] = useState('Joanna')
  const { speak, stop, speaking, voices } = useTextToSpeech()

  // Download / preview state
  const [fetching, setFetching] = useState(false)
  const [audioUrl, setAudioUrl] = useState(null)
  const [fetchError, setFetchError] = useState('')
  const audioRef = useRef(null)

  const voiceList = voices.filter(v => v.lang.startsWith('en') || v.lang.startsWith('hi'))
  const displayVoices = voiceList.length ? voiceList : voices
  const selectedVoice = displayVoices.find(v => v.name === selectedVoiceName) || null

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length
  const estimatedSecs = Math.round((wordCount / 150) * 60 / rate)
  const timeStr = estimatedSecs >= 60
    ? `~${Math.floor(estimatedSecs / 60)} min ${estimatedSecs % 60} sec`
    : `~${estimatedSecs} sec`

  const handleSpeak = () => speak(text, { voice: selectedVoice, rate, pitch })

  // Fetch MP3 from backend TTS proxy
  const handleFetchAudio = async () => {
    if (!text.trim()) return
    setFetching(true)
    setFetchError('')
    setAudioUrl(null)

    try {
      const params = new URLSearchParams({ text: text.trim(), voice: downloadVoice })
      const res = await fetch(`/api/tts?${params}`)

      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || 'Failed to generate audio.')
      }

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      setAudioUrl(url)

      // Auto-play the audio player
      setTimeout(() => audioRef.current?.play(), 100)
    } catch (err) {
      setFetchError(err.message || 'Could not generate audio. Try again.')
    } finally {
      setFetching(false)
    }
  }

  const handleDownload = () => {
    if (!audioUrl) return
    const a = document.createElement('a')
    a.href = audioUrl
    a.download = 'Getfeedio Text to Speech.mp3'
    a.click()
  }

  return (
    <>
      <Helmet>
        <title>Free Text to Speech Online — Browser TTS Tool | GetFeedio</title>
        <meta name="description" content="Convert any text to speech online for free. Choose voice, speed, and pitch. Download as MP3. Works in your browser — no signup needed." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 760 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>Text to Speech</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>
            Listen using your browser's voice engine, or generate & download an MP3.
          </p>

          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            rows={8}
            placeholder="Type or paste text to speak..."
            style={{
              width: '100%', boxSizing: 'border-box',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '14px 16px',
              color: 'var(--text)', fontSize: 15, lineHeight: 1.6,
              resize: 'vertical', fontFamily: 'inherit', outline: 'none',
              marginBottom: 16,
            }}
          />

          {/* ── Section 1: Browser playback ── */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '18px 20px', marginBottom: 16,
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 14 }}>
              🔊 Browser Playback
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>
                  Voice {displayVoices.length === 0 && <span style={{ color: 'var(--warning)' }}>(loading…)</span>}
                </label>
                <select
                  value={selectedVoiceName}
                  onChange={e => setSelectedVoiceName(e.target.value)}
                  style={{
                    width: '100%', background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '9px 12px',
                    color: 'var(--text)', fontSize: 13, outline: 'none', cursor: 'pointer',
                  }}
                >
                  <option value="">Default</option>
                  {displayVoices.map(v => (
                    <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Speed: {rate}×</label>
                <input type="range" min="0.5" max="2" step="0.25" value={rate}
                  onChange={e => setRate(parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--brand)', marginTop: 6 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-3)' }}>
                  <span>0.5×</span><span>1×</span><span>2×</span>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Pitch: {pitch}</label>
                <input type="range" min="0.5" max="1.5" step="0.25" value={pitch}
                  onChange={e => setPitch(parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--brand)', marginTop: 6 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-3)' }}>
                  <span>Low</span><span>Normal</span><span>High</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {speaking ? (
                <button onClick={stop} style={btn('var(--danger)')}>
                  <Square size={15} fill="#fff" /> Stop
                </button>
              ) : (
                <button onClick={handleSpeak} disabled={!text.trim()} style={btn('var(--brand)', !text.trim())}>
                  <Play size={15} fill="#fff" /> Play
                </button>
              )}
              {wordCount > 0 && (
                <span style={{ fontSize: 13, color: 'var(--text-3)' }}>
                  {wordCount} words · {timeStr}
                </span>
              )}
            </div>
          </div>

          {/* ── Section 2: Download MP3 ── */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '18px 20px',
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 14 }}>
              🎵 Generate & Download MP3
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
              <div style={{ minWidth: 220 }}>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Voice</label>
                <select
                  value={downloadVoice}
                  onChange={e => { setDownloadVoice(e.target.value); setAudioUrl(null) }}
                  style={{
                    width: '100%', background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '9px 12px',
                    color: 'var(--text)', fontSize: 13, outline: 'none', cursor: 'pointer',
                  }}
                >
                  {VOICE_OPTIONS.map(group => (
                    <optgroup key={group.group} label={group.group}>
                      {group.voices.map(v => (
                        <option key={v.id} value={v.id}>{v.label}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <button
                onClick={handleFetchAudio}
                disabled={!text.trim() || fetching}
                style={btn('var(--brand)', !text.trim() || fetching)}
              >
                {fetching
                  ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Generating…</>
                  : <><Play size={15} fill="#fff" /> Generate Audio</>
                }
              </button>

              {audioUrl && !fetching && (
                <button onClick={handleDownload} style={btn('#16a34a')}>
                  <Download size={15} /> Download MP3
                </button>
              )}
            </div>

            {/* Audio player */}
            {audioUrl && (
              <audio
                ref={audioRef}
                controls
                src={audioUrl}
                style={{ width: '100%', marginBottom: 8 }}
              />
            )}

            {fetchError && (
              <div style={{
                padding: '10px 14px', borderRadius: 'var(--radius)',
                background: 'var(--danger-bg)', border: '1px solid var(--danger)',
                color: 'var(--danger)', fontSize: 13,
              }}>
                {fetchError}
              </div>
            )}

            <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 8 }}>
              Generates real MP3 audio via TTS. Up to 3000 characters. Works in all browsers.
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function btn(bg, disabled = false) {
  return {
    display: 'flex', alignItems: 'center', gap: 7,
    padding: '10px 20px', borderRadius: 'var(--radius)',
    border: 'none', background: disabled ? 'var(--surface-2)' : bg,
    color: disabled ? 'var(--text-3)' : '#fff',
    fontSize: 14, fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.7 : 1,
    transition: 'opacity 150ms ease',
  }
}
