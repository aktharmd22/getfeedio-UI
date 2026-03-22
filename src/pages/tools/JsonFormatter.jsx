import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

export default function JsonFormatter() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('json-formatter')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const process = async (action) => {
    setError('')
    try {
      const parsed = JSON.parse(input)
      if (action === 'format') setOutput(JSON.stringify(parsed, null, 2))
      else if (action === 'minify') setOutput(JSON.stringify(parsed))
      await recordUsage()
    } catch (e) {
      setError(`Invalid JSON: ${e.message}`)
    }
  }

  return (
    <ToolWrapper slug="json-formatter">
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
        <Button variant="primary" size="sm" onClick={() => process('format')} disabled={!input}>
          Beautify
        </Button>
        <Button variant="ghost" size="sm" onClick={() => process('minify')} disabled={!input}>
          Minify
        </Button>
        {output && <CopyButton text={output} />}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <Textarea
          label="Input JSON"
          placeholder='{"key": "value"}'
          value={input}
          onChange={(e) => { setInput(e.target.value); setError('') }}
          rows={14} mono
          error={error}
        />
        <Textarea label="Output" value={output} rows={14} mono readOnly />
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
