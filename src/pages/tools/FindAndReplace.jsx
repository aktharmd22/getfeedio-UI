import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { Copy, CheckCircle2 } from 'lucide-react'

export default function FindAndReplace() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('find-and-replace')
  const [text, setText] = useState('')
  const [find, setFind] = useState('')
  const [replace, setReplace] = useState('')
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [output, setOutput] = useState('')
  const [count, setCount] = useState(0)
  const [copied, setCopied] = useState(false)

  const matchCount = useMemo(() => {
    if (!find || !text) return 0
    const flags = caseSensitive ? 'g' : 'gi'
    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return (text.match(new RegExp(escaped, flags)) || []).length
  }, [text, find, caseSensitive])

  const handleReplace = async () => {
    if (!find) return
    const ok = await recordUsage()
    if (!ok) return
    const flags = caseSensitive ? 'g' : 'gi'
    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const result = text.replace(new RegExp(escaped, flags), replace)
    setOutput(result)
    setCount(matchCount)
  }

  const copyOutput = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolWrapper slug="find-and-replace">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Find / Replace inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div style={{ position: 'relative' }}>
            <Input
              label="Find"
              placeholder="Text to find…"
              value={find}
              onChange={(e) => setFind(e.target.value)}
            />
            {matchCount > 0 && (
              <span style={{
                position: 'absolute', right: '10px', top: '32px',
                fontSize: '11px', color: 'var(--brand)', fontWeight: 600,
              }}>
                {matchCount} match{matchCount !== 1 ? 'es' : ''}
              </span>
            )}
          </div>
          <Input
            label="Replace with"
            placeholder="Replacement text…"
            value={replace}
            onChange={(e) => setReplace(e.target.value)}
          />
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-2)', cursor: 'pointer' }}>
          <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} />
          Case-sensitive
        </label>

        {/* Text areas */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>Input</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your text here…"
              style={{
                width: '100%', height: '240px', resize: 'vertical',
                padding: '12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '14px', fontFamily: 'inherit',
                outline: 'none', lineHeight: 1.7,
              }}
            />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>
                Output {count > 0 && <span style={{ color: 'var(--brand)', fontSize: '12px' }}>({count} replaced)</span>}
              </label>
              {output && (
                <button onClick={copyOutput} style={{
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
              placeholder="Result appears here after replacing…"
              style={{
                width: '100%', height: '240px', resize: 'vertical',
                padding: '12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '14px', fontFamily: 'inherit',
                outline: 'none', lineHeight: 1.7,
              }}
            />
          </div>
        </div>

        <Button
          variant="primary"
          onClick={handleReplace}
          disabled={!text || !find}
          style={{ alignSelf: 'flex-start' }}
        >
          Replace All
        </Button>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
