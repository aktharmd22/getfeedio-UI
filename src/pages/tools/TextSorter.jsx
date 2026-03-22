import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { ArrowDownAZ, ArrowUpAZ, Copy, CheckCircle2 } from 'lucide-react'

const SORT_OPTIONS = [
  { value: 'az', label: 'A → Z' },
  { value: 'za', label: 'Z → A' },
  { value: 'shortest', label: 'Shortest first' },
  { value: 'longest', label: 'Longest first' },
]

export default function TextSorter() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('text-sorter')
  const [input, setInput] = useState('')
  const [sortBy, setSortBy] = useState('az')
  const [removeBlanks, setRemoveBlanks] = useState(false)
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  const handleSort = async () => {
    const ok = await recordUsage()
    if (!ok) return
    let lines = input.split('\n')
    if (removeBlanks) lines = lines.filter((l) => l.trim())
    if (sortBy === 'az') lines.sort((a, b) => a.localeCompare(b))
    else if (sortBy === 'za') lines.sort((a, b) => b.localeCompare(a))
    else if (sortBy === 'shortest') lines.sort((a, b) => a.length - b.length)
    else if (sortBy === 'longest') lines.sort((a, b) => b.length - a.length)
    setOutput(lines.join('\n'))
  }

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolWrapper slug="text-sorter">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Options row */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {SORT_OPTIONS.map((opt) => (
              <button key={opt.value} onClick={() => setSortBy(opt.value)} style={{
                padding: '7px 14px', borderRadius: 'var(--radius)',
                border: `1px solid ${sortBy === opt.value ? 'var(--brand)' : 'var(--border)'}`,
                background: sortBy === opt.value ? 'var(--brand-dim)' : 'transparent',
                color: sortBy === opt.value ? 'var(--brand)' : 'var(--text-2)',
                fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                transition: 'all 150ms ease',
              }}>{opt.label}</button>
            ))}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-2)', cursor: 'pointer' }}>
            <input type="checkbox" checked={removeBlanks} onChange={(e) => setRemoveBlanks(e.target.checked)} />
            Remove blank lines
          </label>
        </div>

        {/* Text areas */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>
              Input ({input ? input.split('\n').length : 0} lines)
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste lines here, one per line…"
              style={{
                width: '100%', height: '260px', resize: 'vertical',
                padding: '12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '14px', fontFamily: 'var(--font-mono)',
                outline: 'none', lineHeight: 1.6,
              }}
            />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>
                Sorted ({output ? output.split('\n').length : 0} lines)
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
              placeholder="Sorted output appears here…"
              style={{
                width: '100%', height: '260px', resize: 'vertical',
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
          onClick={handleSort}
          disabled={!input.trim()}
          style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <ArrowDownAZ size={15} /> Sort Lines
        </Button>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
