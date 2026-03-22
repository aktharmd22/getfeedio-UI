import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { CopyButton } from '@/components/ui/CopyButton'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum'.split(' ')

function genParagraph(sentences = 5) {
  const result = []
  for (let s = 0; s < sentences; s++) {
    const len = 8 + Math.floor(Math.random() * 10)
    const words = Array.from({ length: len }, () => WORDS[Math.floor(Math.random() * WORDS.length)])
    words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1)
    result.push(words.join(' ') + '.')
  }
  return result.join(' ')
}

export default function LoremIpsum() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('lorem-ipsum-generator')
  const [count, setCount] = useState(3)
  const [type, setType] = useState('paragraphs')
  const [output, setOutput] = useState('')

  const generate = async () => {
    let text = ''
    if (type === 'paragraphs') {
      text = Array.from({ length: count }, () => genParagraph()).join('\n\n')
    } else if (type === 'sentences') {
      text = genParagraph(count)
    } else {
      const words = Array.from({ length: count }, () => WORDS[Math.floor(Math.random() * WORDS.length)])
      text = words.join(' ')
    }
    setOutput(text)
    await recordUsage()
  }

  return (
    <ToolWrapper slug="lorem-ipsum-generator">
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: '16px' }}>
        <Input
          label="Amount"
          type="number"
          value={count}
          onChange={(e) => setCount(Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))}
          min={1} max={50}
          style={{ width: '90px' }}
        />
        <div style={{ display: 'flex', gap: '6px' }}>
          {['paragraphs', 'sentences', 'words'].map((t) => (
            <Button
              key={t} variant={type === t ? 'primary' : 'ghost'} size="sm"
              onClick={() => setType(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </div>
        <Button variant="primary" size="md" onClick={generate}>Generate</Button>
      </div>

      {output && (
        <>
          <div style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '16px',
            fontFamily: 'var(--font-body)', fontSize: '15px', lineHeight: 1.7,
            color: 'var(--text-2)', whiteSpace: 'pre-wrap',
            maxHeight: '400px', overflowY: 'auto',
          }}>
            {output}
          </div>
          <div style={{ marginTop: '12px' }}>
            <CopyButton text={output} />
          </div>
        </>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
