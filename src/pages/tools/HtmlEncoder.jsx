import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { Copy, CheckCircle2 } from 'lucide-react'

function encodeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\//g, '&#x2F;')
}

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
}

export default function HtmlEncoder() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('html-encoder')
  const [mode, setMode] = useState('encode')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  const handleConvert = async () => {
    const ok = await recordUsage()
    if (!ok) return
    setOutput(mode === 'encode' ? encodeHtml(input) : decodeHtml(input))
  }

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolWrapper slug="html-encoder">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Mode toggle */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { value: 'encode', label: 'Encode → HTML Entities' },
            { value: 'decode', label: 'Decode ← HTML Entities' },
          ].map((m) => (
            <button key={m.value} onClick={() => setMode(m.value)} style={{
              padding: '8px 16px', borderRadius: 'var(--radius)',
              border: `1px solid ${mode === m.value ? 'var(--brand)' : 'var(--border)'}`,
              background: mode === m.value ? 'var(--brand-dim)' : 'transparent',
              color: mode === m.value ? 'var(--brand)' : 'var(--text-2)',
              fontSize: '13px', fontWeight: 500, cursor: 'pointer',
              transition: 'all 150ms ease',
            }}>{m.label}</button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>
              {mode === 'encode' ? 'Plain Text' : 'HTML with Entities'}
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === 'encode' ? 'e.g. <div class="hello">World & More</div>' : 'e.g. &lt;div&gt;Hello &amp; World&lt;/div&gt;'}
              style={{
                width: '100%', height: '260px', resize: 'vertical',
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
                {mode === 'encode' ? 'HTML Entities' : 'Decoded Text'}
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
              placeholder="Output appears here…"
              style={{
                width: '100%', height: '260px', resize: 'vertical',
                padding: '12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '13px', fontFamily: 'var(--font-mono)',
                outline: 'none', lineHeight: 1.6,
              }}
            />
          </div>
        </div>

        <Button
          variant="primary"
          onClick={handleConvert}
          disabled={!input.trim()}
          style={{ alignSelf: 'flex-start' }}
        >
          {mode === 'encode' ? 'Encode HTML' : 'Decode HTML'}
        </Button>

        {/* Quick reference */}
        <div style={{ padding: '14px 16px', borderRadius: 'var(--radius)', background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-3)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Common entities
          </div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {[
              { char: '<', entity: '&lt;' },
              { char: '>', entity: '&gt;' },
              { char: '&', entity: '&amp;' },
              { char: '"', entity: '&quot;' },
              { char: "'", entity: '&#39;' },
              { char: '/', entity: '&#x2F;' },
            ].map((e) => (
              <div key={e.char} style={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                <span style={{ color: 'var(--text)' }}>{e.char}</span>
                <span style={{ color: 'var(--text-3)', margin: '0 6px' }}>→</span>
                <span style={{ color: 'var(--brand)' }}>{e.entity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
