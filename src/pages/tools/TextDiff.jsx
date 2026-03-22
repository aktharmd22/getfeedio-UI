import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

function diffLines(a, b) {
  const linesA = a.split('\n')
  const linesB = b.split('\n')
  const result = []
  const max = Math.max(linesA.length, linesB.length)
  for (let i = 0; i < max; i++) {
    const la = linesA[i] ?? null
    const lb = linesB[i] ?? null
    if (la === lb) result.push({ type: 'same', text: la })
    else {
      if (la !== null) result.push({ type: 'removed', text: la })
      if (lb !== null) result.push({ type: 'added', text: lb })
    }
  }
  return result
}

export default function TextDiff() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('text-diff-checker')
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [diff, setDiff] = useState(null)

  const compare = async () => {
    setDiff(diffLines(a, b))
    await recordUsage()
  }

  const colorFor = (type) => {
    if (type === 'added') return { bg: 'var(--success-bg)', color: 'var(--success)', prefix: '+' }
    if (type === 'removed') return { bg: 'var(--danger-bg)', color: 'var(--danger)', prefix: '−' }
    return { bg: 'transparent', color: 'var(--text-2)', prefix: ' ' }
  }

  return (
    <ToolWrapper slug="text-diff-checker">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <Textarea label="Original text" value={a} onChange={(e) => setA(e.target.value)} rows={10} placeholder="Original..." />
        <Textarea label="Modified text" value={b} onChange={(e) => setB(e.target.value)} rows={10} placeholder="Modified..." />
      </div>

      <Button variant="primary" size="md" onClick={compare}>Compare texts</Button>

      {diff && (
        <div style={{
          marginTop: '20px',
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', overflow: 'hidden',
        }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)',
            fontSize: '12px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
            <span style={{ color: 'var(--success)', marginRight: '16px' }}>+ added</span>
            <span style={{ color: 'var(--danger)' }}>− removed</span>
          </div>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {diff.map((line, i) => {
              const s = colorFor(line.type)
              return (
                <div key={i} style={{
                  display: 'flex', gap: '12px',
                  padding: '2px 14px', background: s.bg,
                  fontFamily: 'var(--font-mono)', fontSize: '13px',
                }}>
                  <span style={{ color: s.color, userSelect: 'none', flexShrink: 0 }}>{s.prefix}</span>
                  <span style={{ color: line.type === 'same' ? 'var(--text-3)' : s.color }}>
                    {line.text}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
