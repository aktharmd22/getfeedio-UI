import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import FileDropzone from '@/components/ui/FileDropzone'
import { useToolUsage } from '@/hooks/useToolUsage'
import { convertImage, downloadBlob, formatBytes } from '@/lib/imageUtils'

export default function PngToJpg() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('png-to-jpg')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [bgColor, setBgColor] = useState('#ffffff')
  const [result, setResult] = useState(null)
  const [processing, setProcessing] = useState(false)

  const handleFile = (f) => {
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setResult(null)
  }

  const handleConvert = async () => {
    if (!file) return
    const ok = await recordUsage()
    if (!ok) return
    setProcessing(true)
    try {
      const blob = await convertImage(file, 'image/jpeg', bgColor)
      setResult(blob)
    } catch (err) {
      alert('Conversion failed: ' + (err.message || 'Unknown error'))
    } finally {
      setProcessing(false)
    }
  }

  const baseName = file?.name.replace(/\.[^.]+$/, '') || 'image'

  return (
    <ToolWrapper slug="png-to-jpg">
      {!file ? (
        <FileDropzone accept="image/png,image/gif,image/bmp,image/tiff" onFile={handleFile} label="Drop a PNG (or GIF, BMP) to convert to JPG" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <img src={preview} alt="preview" style={{
              maxWidth: '200px', maxHeight: '160px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', objectFit: 'contain',
              background: 'repeating-conic-gradient(#ccc 0% 25%, white 0% 50%) 0 0 / 16px 16px',
            }} />
            <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <strong>{file.name}</strong>
              <span style={{ color: 'var(--text-3)' }}>{formatBytes(file.size)}</span>
              {result && <span style={{ color: '#22c55e', fontWeight: 600 }}>✓ JPG: {formatBytes(result.size)}</span>}
              <button onClick={() => { setFile(null); setResult(null) }} style={{
                padding: '4px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
                background: 'transparent', color: 'var(--text-2)', fontSize: '12px', cursor: 'pointer', alignSelf: 'flex-start',
              }}>Change file</button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>
              Background color (for transparent areas):
            </label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              style={{ width: '40px', height: '32px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', cursor: 'pointer' }}
            />
            <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-3)' }}>{bgColor}</span>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Button variant="primary" onClick={handleConvert} disabled={processing}>
              {processing ? 'Converting…' : 'Convert to JPG'}
            </Button>
            {result && (
              <Button variant="ghost" onClick={() => downloadBlob(result, `${baseName}.jpg`)}>
                Download JPG ({formatBytes(result.size)})
              </Button>
            )}
          </div>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
