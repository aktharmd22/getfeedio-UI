import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { Copy, CheckCircle2 } from 'lucide-react'

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')     // remove comments
    .replace(/\s+/g, ' ')                  // collapse whitespace
    .replace(/\s*{\s*/g, '{')              // remove spaces around {
    .replace(/\s*}\s*/g, '}')             // remove spaces around }
    .replace(/\s*:\s*/g, ':')             // remove spaces around :
    .replace(/\s*;\s*/g, ';')             // remove spaces around ;
    .replace(/\s*,\s*/g, ',')             // remove spaces around ,
    .replace(/;}/g, '}')                   // remove trailing semicolons
    .trim()
}

function formatBytes(n) {
  if (n < 1024) return `${n} B`
  return `${(n / 1024).toFixed(1)} KB`
}

export default function CssMinifier() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('css-minifier')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  const handleMinify = async () => {
    const ok = await recordUsage()
    if (!ok) return
    setOutput(minifyCss(input))
  }

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const origSize = new Blob([input]).size
  const minSize = new Blob([output]).size
  const saved = origSize - minSize
  const savedPct = origSize > 0 ? ((saved / origSize) * 100).toFixed(1) : 0

  return (
    <ToolWrapper slug="css-minifier">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>
              Input CSS {input && <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>({formatBytes(origSize)})</span>}
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste your CSS here…"
              style={{
                width: '100%', height: '320px', resize: 'vertical',
                padding: '12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '13px', fontFamily: 'var(--font-mono)',
                outline: 'none', lineHeight: 1.6,
              }}
            />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>
                Minified {output && <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>({formatBytes(minSize)})</span>}
              </label>
              {output && (
                <button onClick={copy} style={{
                  display: 'flex', alignItems: 'center', gap: '4px',
                  padding: '3px 10px', borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)', background: 'transparent',
                  color: 'var(--brand)', fontSize: '12px', cursor: 'pointer',
                }}>
                  {copied ? <><CheckCircle2 size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                </button>
              )}
            </div>
            <textarea
              readOnly
              value={output}
              placeholder="Minified CSS appears here…"
              style={{
                width: '100%', height: '320px', resize: 'vertical',
                padding: '12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '13px', fontFamily: 'var(--font-mono)',
                outline: 'none', lineHeight: 1.6, wordBreak: 'break-all',
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <Button
            variant="primary"
            onClick={handleMinify}
            disabled={!input.trim()}
          >
            Minify CSS
          </Button>
          {output && saved > 0 && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '8px 16px', borderRadius: 'var(--radius)',
              background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)',
              fontSize: '13px', color: '#22c55e',
            }}>
              ✓ Saved {formatBytes(saved)} ({savedPct}% reduction)
            </div>
          )}
        </div>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
