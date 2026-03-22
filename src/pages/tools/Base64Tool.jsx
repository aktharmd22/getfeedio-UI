import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

export default function Base64Tool() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('base64-encoder-decoder')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const encode = async () => {
    setError('')
    setOutput(btoa(unescape(encodeURIComponent(input))))
    await recordUsage()
  }

  const decode = async () => {
    setError('')
    try {
      setOutput(decodeURIComponent(escape(atob(input))))
      await recordUsage()
    } catch {
      setError('Invalid Base64 string.')
    }
  }

  return (
    <ToolWrapper slug="base64-encoder-decoder">
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
        <Button variant="primary" size="sm" onClick={encode} disabled={!input}>Encode</Button>
        <Button variant="ghost" size="sm" onClick={decode} disabled={!input}>Decode</Button>
        {output && <CopyButton text={output} />}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <Textarea label="Input" placeholder="Text or Base64 string..." value={input}
          onChange={(e) => { setInput(e.target.value); setError('') }} rows={10} mono />
        <Textarea label="Output" value={output} rows={10} mono readOnly error={error} />
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
