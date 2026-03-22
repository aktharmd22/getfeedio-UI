import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

export default function RemoveDuplicateLines() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('remove-duplicate-lines')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [stats, setStats] = useState(null)
  const [caseSensitive, setCaseSensitive] = useState(true)

  const process = async () => {
    const lines = input.split('\n')
    const seen = new Set()
    const unique = lines.filter((line) => {
      const key = caseSensitive ? line : line.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    setOutput(unique.join('\n'))
    setStats({ original: lines.length, unique: unique.length, removed: lines.length - unique.length })
    await recordUsage()
  }

  return (
    <ToolWrapper slug="remove-duplicate-lines">
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: 'var(--text-2)' }}>
          <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)}
            style={{ accentColor: 'var(--brand)' }} />
          Case sensitive
        </label>
        <Button variant="primary" size="sm" onClick={process} disabled={!input}>
          Remove duplicates
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <Textarea label="Input" placeholder="Paste lines here..." value={input}
          onChange={(e) => setInput(e.target.value)} rows={12} />
        <Textarea label="Output" value={output} rows={12} readOnly />
      </div>

      {stats && (
        <div style={{ marginTop: '12px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-2)' }}>
            {stats.original} lines → {stats.unique} unique
            {stats.removed > 0 && <span style={{ color: 'var(--danger)', marginLeft: '6px' }}>({stats.removed} removed)</span>}
          </span>
          {output && <CopyButton text={output} />}
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
