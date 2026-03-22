import React, { useState, useEffect, useCallback } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check, Download } from 'lucide-react'
import figlet from 'figlet'

// Import fonts explicitly so Vite bundles them
import standard from 'figlet/importable-fonts/Standard.js'
import big from 'figlet/importable-fonts/Big.js'
import banner from 'figlet/importable-fonts/Banner.js'
import block from 'figlet/importable-fonts/Block.js'
import bubble from 'figlet/importable-fonts/Bubble.js'
import digital from 'figlet/importable-fonts/Digital.js'
import doom from 'figlet/importable-fonts/Doom.js'
import graffiti from 'figlet/importable-fonts/Graffiti.js'
import lean from 'figlet/importable-fonts/Lean.js'
import mini from 'figlet/importable-fonts/Mini.js'
import script from 'figlet/importable-fonts/Script.js'
import shadow from 'figlet/importable-fonts/Shadow.js'
import slant from 'figlet/importable-fonts/Slant.js'
import small from 'figlet/importable-fonts/Small.js'
import speed from 'figlet/importable-fonts/Speed.js'
import thin from 'figlet/importable-fonts/Thin.js'

figlet.parseFont('Standard', standard)
figlet.parseFont('Big', big)
figlet.parseFont('Banner', banner)
figlet.parseFont('Block', block)
figlet.parseFont('Bubble', bubble)
figlet.parseFont('Digital', digital)
figlet.parseFont('Doom', doom)
figlet.parseFont('Graffiti', graffiti)
figlet.parseFont('Lean', lean)
figlet.parseFont('Mini', mini)
figlet.parseFont('Script', script)
figlet.parseFont('Shadow', shadow)
figlet.parseFont('Slant', slant)
figlet.parseFont('Small', small)
figlet.parseFont('Speed', speed)
figlet.parseFont('Thin', thin)

const FONTS = ['Standard','Big','Banner','Block','Bubble','Digital',
               'Doom','Graffiti','Lean','Mini','Script','Shadow',
               'Slant','Small','Speed','Thin']

export default function AsciiArtGenerator() {
  const [input, setInput] = useState('')
  const [font, setFont] = useState('Standard')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(false)

  const generate = useCallback((text, f) => {
    if (!text.trim()) { setOutput(''); return }
    setLoading(true)
    figlet.text(text, { font: f }, (err, result) => {
      setOutput(err ? 'Could not render with this font.' : result)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    const t = setTimeout(() => generate(input, font), 300)
    return () => clearTimeout(t)
  }, [input, font, generate])

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const download = () => {
    const blob = new Blob([output], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'ascii-art.txt'
    a.click()
  }

  return (
    <>
      <Helmet>
        <title>Free ASCII Art Generator — Text to ASCII Art Online | GetFeedio</title>
        <meta name="description" content="Generate ASCII art text in 16+ font styles. Perfect for terminal banners, README files, Discord, and social media. Free online ASCII art generator." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 860 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>ASCII Art Generator</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Generate ASCII art text banners in 16+ font styles. Perfect for READMEs, Discord, and terminals.</p>

          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value.slice(0, 20))}
              placeholder="Enter text (max 20 chars)..."
              style={{
                flex: 1, background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '12px 16px',
                color: 'var(--text)', fontSize: 15, outline: 'none',
              }}
            />
            <select
              value={font}
              onChange={e => setFont(e.target.value)}
              style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '12px 14px',
                color: 'var(--text)', fontSize: 13, outline: 'none',
                cursor: 'pointer', minWidth: 130,
              }}
            >
              {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>

          {input.length > 15 && (
            <div style={{ fontSize: 12, color: 'var(--warning)', marginBottom: 12 }}>
              Longer text may look cramped in some fonts
            </div>
          )}

          {(output || loading) && (
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '20px',
              marginBottom: 16,
            }}>
              <pre style={{ fontFamily: 'monospace', fontSize: 14, color: 'var(--text)', margin: 0, overflow: 'auto', lineHeight: 1.3 }}>
                {loading ? 'Generating...' : output}
              </pre>
            </div>
          )}

          {output && !loading && (
            <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
              <button onClick={copy} style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '9px 16px',
                color: 'var(--text-2)', fontSize: 13, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                {copied ? <><Check size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
              </button>
              <button onClick={download} style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '9px 16px',
                color: 'var(--text-2)', fontSize: 13, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <Download size={13} /> Download .txt
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
