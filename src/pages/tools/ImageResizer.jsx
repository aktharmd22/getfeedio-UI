import React, { useState, useRef } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import FileDropzone from '@/components/ui/FileDropzone'
import { useToolUsage } from '@/hooks/useToolUsage'
import { resizeImage, downloadBlob, formatBytes } from '@/lib/imageUtils'

export default function ImageResizer() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('image-resizer')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [origDims, setOrigDims] = useState({ w: 0, h: 0, size: 0 })
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [lockAspect, setLockAspect] = useState(true)
  const [mode, setMode] = useState('px') // px or %
  const [processing, setProcessing] = useState(false)

  const handleFile = (f) => {
    setFile(f)
    const url = URL.createObjectURL(f)
    setPreview(url)
    const img = new Image()
    img.onload = () => {
      setOrigDims({ w: img.width, h: img.height, size: f.size })
      setWidth(String(img.width))
      setHeight(String(img.height))
    }
    img.src = url
  }

  const handleWidthChange = (v) => {
    setWidth(v)
    if (lockAspect && origDims.w && mode === 'px') {
      const ratio = origDims.h / origDims.w
      setHeight(String(Math.round(parseFloat(v) * ratio) || ''))
    }
  }

  const handleHeightChange = (v) => {
    setHeight(v)
    if (lockAspect && origDims.h && mode === 'px') {
      const ratio = origDims.w / origDims.h
      setWidth(String(Math.round(parseFloat(v) * ratio) || ''))
    }
  }

  const handleResize = async () => {
    if (!file) return
    const ok = await recordUsage()
    if (!ok) return
    setProcessing(true)
    try {
      let tw, th
      if (mode === '%') {
        const pct = parseFloat(width) / 100
        tw = Math.round(origDims.w * pct)
        th = Math.round(origDims.h * pct)
      } else {
        tw = parseInt(width) || origDims.w
        th = parseInt(height) || origDims.h
      }
      const blob = await resizeImage(file, tw, th)
      const nameParts = file.name.split('.')
      const ext = nameParts.length > 1 ? nameParts.pop() : 'jpg'
      downloadBlob(blob, `resized-${tw}x${th}.${ext}`)
    } catch (err) {
      alert('Failed to resize image: ' + (err.message || 'Unknown error'))
    } finally {
      setProcessing(false)
    }
  }

  const targetW = mode === '%' ? Math.round(origDims.w * (parseFloat(width) || 100) / 100) : parseInt(width) || origDims.w
  const targetH = mode === '%' ? Math.round(origDims.h * (parseFloat(width) || 100) / 100) : parseInt(height) || origDims.h

  return (
    <ToolWrapper slug="image-resizer">
      {!file ? (
        <FileDropzone accept="image/*" onFile={handleFile} label="Drop an image or click to upload (JPG, PNG, GIF, WebP)" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Preview + info */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <img src={preview} alt="preview" style={{
              maxWidth: '200px', maxHeight: '160px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', objectFit: 'contain',
            }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px' }}>
              <div style={{ color: 'var(--text-2)' }}>
                <strong style={{ color: 'var(--text)' }}>{file.name}</strong>
              </div>
              <div style={{ color: 'var(--text-3)' }}>Original: {origDims.w} × {origDims.h}px · {formatBytes(origDims.size)}</div>
              <div style={{ color: 'var(--text-3)' }}>Target: {targetW} × {targetH}px</div>
              <button onClick={() => { setFile(null); setPreview(null) }} style={{
                padding: '5px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
                background: 'transparent', color: 'var(--text-2)', fontSize: '12px', cursor: 'pointer', alignSelf: 'flex-start',
              }}>Change image</button>
            </div>
          </div>

          {/* Mode toggle */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {['px', '%'].map((m) => (
              <button key={m} onClick={() => setMode(m)} style={{
                padding: '7px 16px', borderRadius: 'var(--radius)',
                border: `1px solid ${mode === m ? 'var(--brand)' : 'var(--border)'}`,
                background: mode === m ? 'var(--brand-dim)' : 'transparent',
                color: mode === m ? 'var(--brand)' : 'var(--text-2)',
                fontSize: '13px', fontWeight: 500, cursor: 'pointer', transition: 'all 150ms ease',
              }}>{m === 'px' ? 'Pixels' : 'Percentage'}</button>
            ))}
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-2)', cursor: 'pointer' }}>
              <input type="checkbox" checked={lockAspect} onChange={(e) => setLockAspect(e.target.checked)} />
              Lock aspect ratio
            </label>
          </div>

          {mode === 'px' ? (
            <div style={{ display: 'flex', gap: '12px', maxWidth: '320px' }}>
              <Input label="Width (px)" type="number" value={width} onChange={(e) => handleWidthChange(e.target.value)} />
              <Input label="Height (px)" type="number" value={height} onChange={(e) => handleHeightChange(e.target.value)} disabled={lockAspect} />
            </div>
          ) : (
            <div style={{ maxWidth: '180px' }}>
              <Input label="Scale (%)" type="number" value={width} onChange={(e) => setWidth(e.target.value)} placeholder="e.g. 50" />
            </div>
          )}

          <Button
            variant="primary"
            onClick={handleResize}
            disabled={processing}
            style={{ alignSelf: 'flex-start' }}
          >
            {processing ? 'Resizing…' : 'Download Resized Image'}
          </Button>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
