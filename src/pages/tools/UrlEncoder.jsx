import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

export default function UrlEncoder() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('url-encoder-decoder')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const encode = async () => {
    setError('')
    setOutput(encodeURIComponent(input))
    await recordUsage()
  }

  const decode = async () => {
    setError('')
    try {
      setOutput(decodeURIComponent(input))
      await recordUsage()
    } catch {
      setError('Invalid URL-encoded string.')
    }
  }

  return (
    <ToolWrapper slug="url-encoder-decoder">
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
        <Button variant="primary" size="sm" onClick={encode} disabled={!input}>Encode</Button>
        <Button variant="ghost" size="sm" onClick={decode} disabled={!input}>Decode</Button>
        {output && <CopyButton text={output} />}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <Textarea label="Input" placeholder="https://example.com/path?q=hello world" value={input}
          onChange={(e) => { setInput(e.target.value); setError('') }} rows={8} mono />
        <Textarea label="Output" value={output} rows={8} mono readOnly error={error} />
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
