import React, { useState, useRef } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'

export default function QrScanner() {
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const canvasRef = useRef(null)

  const handleFile = async (file) => {
    if (!file) return
    setError('')
    setResult('')
    setLoading(true)
    try {
      const bitmap = await createImageBitmap(file)
      const canvas = canvasRef.current
      canvas.width = bitmap.width
      canvas.height = bitmap.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(bitmap, 0, 0)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

      // Use the BarcodeDetector API if available
      if ('BarcodeDetector' in window) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code', 'aztec', 'data_matrix'] })
        const codes = await detector.detect(canvas)
        if (codes.length > 0) {
          setResult(codes[0].rawValue)
        } else {
          setError('No QR code found in the image.')
        }
      } else {
        // Fallback: prompt user that BarcodeDetector is not available
        setError('QR scanning is not supported in this browser. Try Chrome or Edge.')
      }
    } catch (err) {
      setError('Failed to process the image. Please try a clearer QR code image.')
    } finally {
      setLoading(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file?.type.startsWith('image/')) handleFile(file)
  }

  const onDragOver = (e) => e.preventDefault()

  const copy = async () => {
    await navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isUrl = result && (result.startsWith('http://') || result.startsWith('https://'))

  return (
    <ToolWrapper slug="qr-scanner">
      <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '16px' }}>
        Scan QR codes from uploaded images. Works entirely in your browser — no data is sent to any server.
        <br />
        <span style={{ color: '#f97316' }}>Note: Requires Chrome 83+ or Edge 83+ (BarcodeDetector API).</span>
      </div>

      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        style={{
          border: '2px dashed var(--border)', borderRadius: 'var(--radius-lg)',
          padding: '40px 20px', textAlign: 'center', cursor: 'pointer',
          background: 'var(--surface-2)', marginBottom: '16px',
          transition: 'border-color 0.15s',
        }}
        onClick={() => document.getElementById('qr-file-input').click()}
      >
        <div style={{ fontSize: '32px', marginBottom: '8px' }}>📷</div>
        <div style={{ fontSize: '14px', color: 'var(--text-2)' }}>Drop a QR code image here</div>
        <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '4px' }}>or click to select an image</div>
        <input
          id="qr-file-input"
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={e => handleFile(e.target.files?.[0])}
        />
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {loading && (
        <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-3)' }}>
          Scanning…
        </div>
      )}

      {error && (
        <div style={{
          padding: '12px 16px', background: '#ef444422', border: '1px solid #ef4444',
          borderRadius: 'var(--radius)', fontSize: '13px', color: '#ef4444',
        }}>
          {error}
        </div>
      )}

      {result && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '20px',
        }}>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '8px', fontWeight: 600, textTransform: 'uppercase' }}>
            ✅ QR Code Decoded
          </div>
          <div style={{
            fontSize: '15px', color: 'var(--text)', wordBreak: 'break-all',
            fontFamily: isUrl ? 'inherit' : 'monospace',
            padding: '12px', background: 'var(--surface)', borderRadius: 'var(--radius)',
            marginBottom: '12px',
          }}>
            {result}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={copy}
              style={{
                background: 'var(--brand)', color: '#fff', border: 'none',
                borderRadius: 'var(--radius)', padding: '7px 16px',
                fontSize: '13px', fontWeight: 500, cursor: 'pointer',
              }}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
            {isUrl && (
              <a
                href={result}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: 'none', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '7px 14px',
                  fontSize: '13px', color: 'var(--text-2)', textDecoration: 'none',
                }}
              >
                Open URL
              </a>
            )}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
