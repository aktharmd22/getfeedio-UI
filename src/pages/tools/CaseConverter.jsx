import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

const toTitleCase = (str) =>
  str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())

const toCamelCase = (str) =>
  str.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase())

const toSnakeCase = (str) =>
  str.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')

const toKebabCase = (str) =>
  str.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

const CASES = [
  { label: 'UPPERCASE', fn: (s) => s.toUpperCase() },
  { label: 'lowercase', fn: (s) => s.toLowerCase() },
  { label: 'Title Case', fn: toTitleCase },
  { label: 'Sentence case', fn: (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() },
  { label: 'camelCase', fn: toCamelCase },
  { label: 'snake_case', fn: toSnakeCase },
  { label: 'kebab-case', fn: toKebabCase },
]

export default function CaseConverter() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('case-converter')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [active, setActive] = useState(null)

  const convert = async (c) => {
    setActive(c.label)
    setOutput(c.fn(input))
    await recordUsage()
  }

  return (
    <ToolWrapper slug="case-converter">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <Textarea
          label="Input text"
          placeholder="Type or paste text..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={8}
        />
        <Textarea
          label="Output"
          value={output}
          rows={8}
          readOnly
        />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
        {CASES.map((c) => (
          <Button
            key={c.label}
            variant={active === c.label ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => convert(c)}
            disabled={!input}
          >
            {c.label}
          </Button>
        ))}
      </div>

      {output && (
        <div style={{ marginTop: '12px' }}>
          <CopyButton text={output} label="Copy result" />
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
