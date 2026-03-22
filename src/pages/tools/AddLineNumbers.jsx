import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { Copy, CheckCircle2 } from 'lucide-react'

const SEP_OPTIONS = [
  { value: '\t', label: 'Tab' },
  { value: '. ', label: 'Dot space' },
  { value: ') ', label: ') space' },
  { value: ' ', label: 'Space' },
]

export default function AddLineNumbers() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('add-line-numbers')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [startNum, setStartNum] = useState('1')
  const [sep, setSep] = useState('. ')
  const [copied, setCopied] = useState(false)

  const handleAdd = async () => {
    const ok = await recordUsage()
    if (!ok) return
    const start = parseInt(startNum) || 1
    const lines = input.split('\n')
    const result = lines.map((line, i) => `${start + i}${sep}${line}`).join('\n')
    setOutput(result)
  }

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolWrapper slug="add-line-numbers">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Options */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ width: '130px' }}>
            <Input
              label="Start from"
              type="number"
              value={startNum}
              onChange={(e) => setStartNum(e.target.value)}
            />
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>
              Separator
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {SEP_OPTIONS.map((s) => (
                <button key={s.label} onClick={() => setSep(s.value)} style={{
                  padding: '7px 13px', borderRadius: 'var(--radius)',
                  border: `1px solid ${sep === s.value ? 'var(--brand)' : 'var(--border)'}`,
                  background: sep === s.value ? 'var(--brand-dim)' : 'transparent',
                  color: sep === s.value ? 'var(--brand)' : 'var(--text-2)',
                  fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}>{s.label}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Text areas */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>Input</label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste text here…"
              style={{
                width: '100%', height: '240px', resize: 'vertical',
                padding: '12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '14px', fontFamily: 'var(--font-mono)',
                outline: 'none', lineHeight: 1.6,
              }}
            />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>Output</label>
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
              placeholder="Numbered output appears here…"
              style={{
                width: '100%', height: '240px', resize: 'vertical',
                padding: '12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '14px', fontFamily: 'var(--font-mono)',
                outline: 'none', lineHeight: 1.6,
              }}
            />
          </div>
        </div>

        <Button
          variant="primary"
          onClick={handleAdd}
          disabled={!input.trim()}
          style={{ alignSelf: 'flex-start' }}
        >
          Add Line Numbers
        </Button>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
