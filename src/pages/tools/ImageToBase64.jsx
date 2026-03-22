import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import FileDropzone from '@/components/ui/FileDropzone'
import { useToolUsage } from '@/hooks/useToolUsage'
import { formatBytes } from '@/lib/imageUtils'
import { Copy, CheckCircle2 } from 'lucide-react'

export default function ImageToBase64() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('image-to-base64')
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [outputType, setOutputType] = useState('dataUri') // dataUri or base64
  const [copied, setCopied] = useState(false)

  const handleFile = async (f) => {
    setFile(f)
    const ok = await recordUsage()
    if (!ok) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUri = e.target.result
      const base64 = dataUri.split(',')[1]
      setResult({ dataUri, base64, mime: f.type })
    }
    reader.readAsDataURL(f)
  }

  const output = result ? (outputType === 'dataUri' ? result.dataUri : result.base64) : ''

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolWrapper slug="image-to-base64">
      {!file ? (
        <FileDropzone accept="image/*" onFile={handleFile} label="Drop any image (JPG, PNG, GIF, SVG, WebP) to convert" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '14px' }}>{file.name}</strong>
            <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{formatBytes(file.size)}</span>
            {result && <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>→ {formatBytes(output.length)} base64</span>}
            <button onClick={() => { setFile(null); setResult(null) }} style={{
              padding: '4px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
              background: 'transparent', color: 'var(--text-2)', fontSize: '12px', cursor: 'pointer',
            }}>Change image</button>
          </div>

          {result && (
            <>
              {/* Mode toggle */}
              <div style={{ display: 'flex', gap: '8px' }}>
                {[
                  { value: 'dataUri', label: 'Data URI (for HTML/CSS)' },
                  { value: 'base64', label: 'Raw Base64' },
                ].map((m) => (
                  <button key={m.value} onClick={() => setOutputType(m.value)} style={{
                    padding: '7px 14px', borderRadius: 'var(--radius)',
                    border: `1px solid ${outputType === m.value ? 'var(--brand)' : 'var(--border)'}`,
                    background: outputType === m.value ? 'var(--brand-dim)' : 'transparent',
                    color: outputType === m.value ? 'var(--brand)' : 'var(--text-2)',
                    fontSize: '13px', fontWeight: 500, cursor: 'pointer', transition: 'all 150ms ease',
                  }}>{m.label}</button>
                ))}
              </div>

              {/* Output */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>
                    {outputType === 'dataUri' ? 'Data URI' : 'Base64 String'}
                    <span style={{ fontWeight: 400, color: 'var(--text-3)', marginLeft: '8px' }}>
                      ({formatBytes(output.length)})
                    </span>
                  </label>
                  <button onClick={copy} style={{
                    display: 'flex', alignItems: 'center', gap: '4px',
                    padding: '4px 12px', borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)', background: 'transparent',
                    color: 'var(--brand)', fontSize: '12px', cursor: 'pointer',
                  }}>
                    {copied ? <><CheckCircle2 size={12} /> Copied</> : <><Copy size={12} /> Copy all</>}
                  </button>
                </div>
                <textarea
                  readOnly
                  value={output}
                  style={{
                    width: '100%', height: '160px', resize: 'vertical',
                    padding: '12px', borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)', background: 'var(--surface-2)',
                    color: 'var(--text)', fontSize: '11px', fontFamily: 'var(--font-mono)',
                    outline: 'none', wordBreak: 'break-all',
                  }}
                />
              </div>

              {/* Usage snippet */}
              <div style={{ padding: '14px 16px', borderRadius: 'var(--radius)', background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                  Usage example
                </div>
                <code style={{ fontSize: '12px', color: 'var(--brand)', fontFamily: 'var(--font-mono)' }}>
                  {outputType === 'dataUri'
                    ? `<img src="${result.dataUri.slice(0, 60)}…" />`
                    : `background-image: url("data:${result.mime};base64,${result.base64.slice(0, 40)}…");`
                  }
                </code>
              </div>
            </>
          )}
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
