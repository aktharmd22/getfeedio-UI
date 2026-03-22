import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { CopyButton } from '@/components/ui/CopyButton'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-512']

async function hashText(text, algo) {
  const encoder = new TextEncoder()
  const data = encoder.encode(text)
  const buf = await crypto.subtle.digest(algo, data)
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function HashGenerator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('hash-generator')
  const [input, setInput] = useState('')
  const [hashes, setHashes] = useState({})

  const generate = async () => {
    const results = {}
    for (const algo of ALGOS) {
      results[algo] = await hashText(input, algo)
    }
    setHashes(results)
    await recordUsage()
  }

  return (
    <ToolWrapper slug="hash-generator">
      <Textarea
        placeholder="Enter text to hash..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={4}
      />

      <div style={{ marginTop: '12px' }}>
        <Button variant="primary" size="md" onClick={generate} disabled={!input}>
          Generate hashes
        </Button>
      </div>

      {Object.keys(hashes).length > 0 && (
        <div style={{
          marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px',
        }}>
          {ALGOS.map((algo) => (
            <div key={algo} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '14px 16px',
            }}>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', fontWeight: 600,
                textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                {algo}
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <code style={{
                  fontFamily: 'var(--font-mono)', fontSize: '13px',
                  color: 'var(--text)', flex: 1, wordBreak: 'break-all',
                }}>
                  {hashes[algo]}
                </code>
                <CopyButton text={hashes[algo]} size="sm" />
              </div>
            </div>
          ))}
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
