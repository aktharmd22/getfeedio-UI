import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import FileDropzone from '@/components/ui/FileDropzone'
import { useToolUsage } from '@/hooks/useToolUsage'
import { downloadBlob, formatBytes } from '@/lib/imageUtils'

export default function ImageCompressor() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('image-compressor')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [quality, setQuality] = useState(80)
  const [result, setResult] = useState(null)
  const [processing, setProcessing] = useState(false)

  const handleFile = (f) => {
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setResult(null)
  }

  const handleCompress = async () => {
    if (!file) return
    const ok = await recordUsage()
    if (!ok) return
    setProcessing(true)
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        canvas.getContext('2d').drawImage(img, 0, 0)
        URL.revokeObjectURL(url)
        const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
        canvas.toBlob((blob) => {
          if (blob) setResult({ blob, size: blob.size, mime: mimeType })
          setProcessing(false)
        }, mimeType, quality / 100)
      } catch {
        URL.revokeObjectURL(url)
        setProcessing(false)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      setProcessing(false)
      alert('Could not load this image file.')
    }
    img.src = url
  }

  const saved = file && result ? file.size - result.size : 0
  const savedPct = file && result ? ((saved / file.size) * 100).toFixed(1) : 0

  return (
    <ToolWrapper slug="image-compressor">
      {!file ? (
        <FileDropzone accept="image/jpeg,image/png,image/webp" onFile={handleFile} label="Drop JPG, PNG, or WebP to compress" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Preview */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <img src={preview} alt="preview" style={{
              maxWidth: '200px', maxHeight: '160px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', objectFit: 'contain',
            }} />
            <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <strong style={{ color: 'var(--text)' }}>{file.name}</strong>
              <span style={{ color: 'var(--text-3)' }}>Original: {formatBytes(file.size)}</span>
              {result && (
                <>
                  <span style={{ color: 'var(--text-3)' }}>Compressed: {formatBytes(result.size)}</span>
                  {saved > 0 ? (
                    <span style={{ color: '#22c55e', fontWeight: 600 }}>✓ Saved {formatBytes(saved)} ({savedPct}%)</span>
                  ) : (
                    <span style={{ color: 'var(--text-3)' }}>Already optimised</span>
                  )}
                </>
              )}
              <button onClick={() => { setFile(null); setResult(null) }} style={{
                padding: '4px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
                background: 'transparent', color: 'var(--text-2)', fontSize: '12px', cursor: 'pointer', alignSelf: 'flex-start', marginTop: '4px',
              }}>Change image</button>
            </div>
          </div>

          {/* Quality slider */}
          <div style={{ maxWidth: '360px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>Quality</label>
              <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--brand)' }}>{quality}%</span>
            </div>
            <input
              type="range" min="10" max="100" value={quality}
              onChange={(e) => setQuality(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--brand)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-3)', marginTop: '4px' }}>
              <span>Smaller file</span>
              <span>Better quality</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Button
              variant="primary"
              onClick={handleCompress}
              disabled={processing}
              style={{ alignSelf: 'flex-start' }}
            >
              {processing ? 'Compressing…' : 'Compress Image'}
            </Button>
            {result && (
              <Button
                variant="ghost"
                onClick={() => downloadBlob(result.blob, `compressed-${file.name}`)}
              >
                Download ({formatBytes(result.size)})
              </Button>
            )}
          </div>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
