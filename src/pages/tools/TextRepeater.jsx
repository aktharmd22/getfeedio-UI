import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { Copy, CheckCircle2 } from 'lucide-react'

const SEP_OPTIONS = [
  { value: '\n', label: 'New line' },
  { value: ', ', label: 'Comma' },
  { value: ' ', label: 'Space' },
  { value: '', label: 'None' },
]

export default function TextRepeater() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('text-repeater')
  const [text, setText] = useState('')
  const [count, setCount] = useState('5')
  const [sep, setSep] = useState('\n')
  const [customSep, setCustomSep] = useState('')
  const [useCustom, setUseCustom] = useState(false)
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  const handleRepeat = async () => {
    if (!text || !count) return
    const ok = await recordUsage()
    if (!ok) return
    const n = Math.min(parseInt(count) || 1, 1000)
    const separator = useCustom ? customSep : sep
    setOutput(Array(n).fill(text).join(separator))
  }

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolWrapper slug="text-repeater">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '600px' }}>
        <Input
          label="Text to repeat"
          placeholder="Enter text, word, or phrase…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ width: '120px' }}>
            <Input
              label="Repeat N times"
              type="number"
              placeholder="5"
              value={count}
              onChange={(e) => setCount(e.target.value)}
              min={1}
              max={1000}
            />
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>
              Separator
            </label>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {SEP_OPTIONS.map((s) => (
                <button key={s.label} onClick={() => { setSep(s.value); setUseCustom(false) }} style={{
                  padding: '7px 13px', borderRadius: 'var(--radius)',
                  border: `1px solid ${!useCustom && sep === s.value ? 'var(--brand)' : 'var(--border)'}`,
                  background: !useCustom && sep === s.value ? 'var(--brand-dim)' : 'transparent',
                  color: !useCustom && sep === s.value ? 'var(--brand)' : 'var(--text-2)',
                  fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}>{s.label}</button>
              ))}
              <button onClick={() => setUseCustom(true)} style={{
                padding: '7px 13px', borderRadius: 'var(--radius)',
                border: `1px solid ${useCustom ? 'var(--brand)' : 'var(--border)'}`,
                background: useCustom ? 'var(--brand-dim)' : 'transparent',
                color: useCustom ? 'var(--brand)' : 'var(--text-2)',
                fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                transition: 'all 150ms ease',
              }}>Custom</button>
            </div>
          </div>
        </div>

        {useCustom && (
          <Input
            label="Custom separator"
            placeholder="e.g. | or — or  …"
            value={customSep}
            onChange={(e) => setCustomSep(e.target.value)}
            style={{ maxWidth: '240px' }}
          />
        )}

        <Button
          variant="primary"
          onClick={handleRepeat}
          disabled={!text}
          style={{ alignSelf: 'flex-start' }}
        >
          Repeat Text
        </Button>

        {output && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>
                Output ({output.length.toLocaleString()} characters)
              </label>
              <button onClick={copy} style={{
                display: 'flex', alignItems: 'center', gap: '4px',
                padding: '4px 12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'transparent',
                color: 'var(--brand)', fontSize: '12px', cursor: 'pointer',
              }}>
                {copied ? <><CheckCircle2 size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
              </button>
            </div>
            <textarea
              readOnly
              value={output}
              style={{
                width: '100%', height: '180px', resize: 'vertical',
                padding: '12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '14px', fontFamily: 'var(--font-mono)',
                outline: 'none', lineHeight: 1.6,
              }}
            />
          </div>
        )}
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
