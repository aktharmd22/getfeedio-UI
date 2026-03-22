import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import FileDropzone from '@/components/ui/FileDropzone'
import { useToolUsage } from '@/hooks/useToolUsage'
import { convertImage, downloadBlob, formatBytes } from '@/lib/imageUtils'

export default function JpgToPng() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('jpg-to-png')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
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
      const blob = await convertImage(file, 'image/png')
      setResult(blob)
    } catch (err) {
      alert('Conversion failed: ' + (err.message || 'Unknown error'))
    } finally {
      setProcessing(false)
    }
  }

  const baseName = file?.name.replace(/\.[^.]+$/, '') || 'image'

  return (
    <ToolWrapper slug="jpg-to-png">
      {!file ? (
        <FileDropzone accept="image/jpeg,image/jpg,image/webp,image/bmp" onFile={handleFile} label="Drop a JPG, JPEG, or WebP to convert to PNG" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <img src={preview} alt="preview" style={{
              maxWidth: '200px', maxHeight: '160px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', objectFit: 'contain',
            }} />
            <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <strong>{file.name}</strong>
              <span style={{ color: 'var(--text-3)' }}>{formatBytes(file.size)}</span>
              {result && (
                <div style={{ color: 'var(--text-3)' }}>
                  PNG: {formatBytes(result.size)}
                  <span style={{ fontSize: '12px', marginLeft: '6px', color: result.size > file.size ? '#f59e0b' : '#22c55e' }}>
                    {result.size > file.size ? '(PNG is lossless, may be larger)' : ''}
                  </span>
                </div>
              )}
              <button onClick={() => { setFile(null); setResult(null) }} style={{
                padding: '4px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
                background: 'transparent', color: 'var(--text-2)', fontSize: '12px', cursor: 'pointer', alignSelf: 'flex-start',
              }}>Change file</button>
            </div>
          </div>

          <div style={{
            padding: '12px 16px', borderRadius: 'var(--radius)',
            background: 'var(--brand-dim)', border: '1px solid rgba(46,126,239,0.2)',
            fontSize: '13px', color: 'var(--text-2)',
          }}>
            💡 PNG is lossless and supports transparency. The converted file may be larger than the original JPG.
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Button variant="primary" onClick={handleConvert} disabled={processing}>
              {processing ? 'Converting…' : 'Convert to PNG'}
            </Button>
            {result && (
              <Button variant="ghost" onClick={() => downloadBlob(result, `${baseName}.png`)}>
                Download PNG ({formatBytes(result.size)})
              </Button>
            )}
          </div>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
