import React from 'react'
import { TOOLS } from '@/lib/constants'
import { ToolCard } from './ToolCard'

export default function RelatedTools({ currentSlug }) {
  const current = TOOLS.find((t) => t.slug === currentSlug)
  if (!current) return null

  const related = current.related
    .map((s) => TOOLS.find((t) => t.slug === s))
    .filter(Boolean)

  if (related.length === 0) return null

  return (
    <section style={{ marginTop: '64px' }}>
      <h2 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '18px', fontWeight: 600,
        marginBottom: '16px', color: 'var(--text)',
      }}>
        Related tools
      </h2>
      <div className="related-grid">
        {related.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} compact />
        ))}
      </div>
    </section>
  )
}
