import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

export default function UuidGenerator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('uuid-generator')
  const [count, setCount] = useState(5)
  const [uuids, setUuids] = useState([])

  const generate = async () => {
    setUuids(Array.from({ length: count }, () => generateUUID()))
    await recordUsage()
  }

  return (
    <ToolWrapper slug="uuid-generator">
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: '16px' }}>
        <Input
          label="How many UUIDs?"
          type="number" min={1} max={100}
          value={count}
          onChange={(e) => setCount(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
          style={{ width: '120px' }}
        />
        <Button variant="primary" size="md" onClick={generate}>Generate</Button>
        {uuids.length > 0 && <CopyButton text={uuids.join('\n')} label="Copy all" />}
      </div>

      {uuids.length > 0 && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', overflow: 'hidden',
        }}>
          {uuids.map((uuid, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '10px 14px',
              borderBottom: i < uuids.length - 1 ? '1px solid var(--border)' : 'none',
              gap: '12px',
            }}>
              <code style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: 'var(--text)', flex: 1, wordBreak: 'break-all' }}>
                {uuid}
              </code>
              <CopyButton text={uuid} label="" size="sm" />
            </div>
          ))}
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
