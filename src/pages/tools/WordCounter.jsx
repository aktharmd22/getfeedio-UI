import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Textarea } from '@/components/ui/Textarea'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

function StatCard({ label, value }) {
  return (
    <div style={{
      background: 'var(--surface-2)', borderRadius: 'var(--radius)',
      padding: '14px 16px', textAlign: 'center',
      border: '1px solid var(--border)',
    }}>
      <div style={{ fontSize: '22px', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--brand)' }}>
        {value.toLocaleString()}
      </div>
      <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '4px' }}>{label}</div>
    </div>
  )
}

export default function WordCounter() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('word-counter')
  const [input, setInput] = useState('')

  const words = input.trim() ? input.trim().split(/\s+/).length : 0
  const chars = input.length
  const charsNoSpace = input.replace(/\s/g, '').length
  const sentences = (input.match(/[.!?]+/g) || []).length
  const paragraphs = input.split(/\n\n+/).filter((p) => p.trim()).length
  const readTime = Math.max(1, Math.ceil(words / 200))

  const handleChange = (e) => {
    setInput(e.target.value)
    if (e.target.value.length === 1) recordUsage()
  }

  return (
    <ToolWrapper slug="word-counter">
      <Textarea
        placeholder="Paste or type your text here..."
        value={input}
        onChange={handleChange}
        rows={10}
      />

      <div className="stats-grid" style={{ marginTop: '16px' }}>
        <StatCard label="Words" value={words} />
        <StatCard label="Characters" value={chars} />
        <StatCard label="No spaces" value={charsNoSpace} />
        <StatCard label="Sentences" value={sentences} />
        <StatCard label="Paragraphs" value={paragraphs} />
        <StatCard label="Read time (min)" value={readTime} />
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
