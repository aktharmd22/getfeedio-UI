import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'

export default function LoremPicsum() {
  const [width, setWidth] = useState(800)
  const [height, setHeight] = useState(600)
  const [grayscale, setGrayscale] = useState(false)
  const [blur, setBlur] = useState(0)
  const [seed, setSeed] = useState('')
  const [imageId, setImageId] = useState(null)

  function buildUrl(id) {
    const base = seed
      ? `https://picsum.photos/seed/${seed}/${width}/${height}`
      : id != null
        ? `https://picsum.photos/id/${id}/${width}/${height}`
        : `https://picsum.photos/${width}/${height}`
    const params = new URLSearchParams()
    if (grayscale) params.set('grayscale', '')
    if (blur > 0) params.set('blur', blur)
    const q = params.toString()
    return q ? `${base}?${q}` : base
  }

  const [currentUrl, setCurrentUrl] = useState(null)
  const [copied, setCopied] = useState(false)

  const generate = () => {
    setCurrentUrl(buildUrl(imageId) + `&_t=${Date.now()}`)
  }

  const copy = async () => {
    await navigator.clipboard.writeText(buildUrl(imageId))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const numStyle = {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '8px 10px',
    color: 'var(--text)', fontSize: '14px', width: '80px', outline: 'none',
  }

  return (
    <ToolWrapper slug="lorem-picsum">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-end', marginBottom: '20px' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Width (px)</div>
          <input type="number" style={numStyle} value={width} min="1" max="5000"
            onChange={e => setWidth(Number(e.target.value))} />
        </div>
        <div style={{ fontSize: '18px', color: 'var(--text-3)', paddingBottom: '2px' }}>×</div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Height (px)</div>
          <input type="number" style={numStyle} value={height} min="1" max="5000"
            onChange={e => setHeight(Number(e.target.value))} />
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Seed (optional)</div>
          <input
            style={{ ...numStyle, width: '100px' }}
            placeholder="e.g. abc"
            value={seed}
            onChange={e => setSeed(e.target.value)}
          />
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Blur (0–10)</div>
          <input type="number" style={numStyle} value={blur} min="0" max="10"
            onChange={e => setBlur(Number(e.target.value))} />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-2)', cursor: 'pointer', paddingBottom: '4px' }}>
          <input type="checkbox" checked={grayscale} onChange={e => setGrayscale(e.target.checked)} />
          Grayscale
        </label>
        <button
          onClick={generate}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Generate
        </button>
      </div>

      {currentUrl && (
        <div>
          <div style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', overflow: 'hidden', marginBottom: '10px',
          }}>
            <img
              src={currentUrl}
              alt="Lorem Picsum"
              style={{ width: '100%', display: 'block', maxHeight: '400px', objectFit: 'cover' }}
              onError={e => { e.target.style.display = 'none' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={generate}
              style={{
                background: 'none', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '6px 14px',
                fontSize: '13px', color: 'var(--text-2)', cursor: 'pointer',
              }}
            >
              New Image
            </button>
            <button
              onClick={copy}
              style={{
                background: 'none', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '6px 14px',
                fontSize: '13px', color: 'var(--text-2)', cursor: 'pointer',
              }}
            >
              {copied ? 'Copied!' : 'Copy URL'}
            </button>
            <a
              href={currentUrl}
              download={`picsum-${width}x${height}.jpg`}
              style={{
                background: 'none', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '6px 14px',
                fontSize: '13px', color: 'var(--text-2)', textDecoration: 'none',
              }}
            >
              Download
            </a>
          </div>
          <div style={{
            marginTop: '10px', padding: '8px 12px',
            background: 'var(--surface-2)', borderRadius: 'var(--radius)',
            fontSize: '12px', fontFamily: 'monospace', color: 'var(--text-3)',
            wordBreak: 'break-all',
          }}>
            {buildUrl(imageId)}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
