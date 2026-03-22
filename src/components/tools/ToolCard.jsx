import React from 'react'
import { Link } from 'react-router-dom'
import * as Icons from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import NewBadge from '@/components/ui/NewBadge'
import { CATEGORIES } from '@/lib/constants'

export function ToolCard({ tool, compact = false }) {
  const IconComponent = Icons[tool.icon] || Icons.Wrench
  const cat = CATEGORIES[tool.category]

  return (
    <Link
      to={`/tools/${tool.slug}`}
      style={{ textDecoration: 'none', display: 'block' }}
    >
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: compact ? '14px' : '20px',
          transition: 'border-color 150ms ease',
          height: '100%',
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-2)'
          e.currentTarget.style.background = 'var(--surface-2)'
          e.currentTarget.style.transform = 'translateY(-1px)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--border)'
          e.currentTarget.style.background = 'var(--surface)'
          e.currentTarget.style.transform = 'none'
        }}
      >
        {/* Icon + category */}
        <div style={{
          display: 'flex', alignItems: 'flex-start',
          justifyContent: 'space-between', marginBottom: compact ? '8px' : '12px',
        }}>
          <div style={{
            width: compact ? '32px' : '40px',
            height: compact ? '32px' : '40px',
            borderRadius: 'var(--radius)',
            background: `${cat?.color || 'var(--brand)'}18`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: cat?.color || 'var(--brand)',
            flexShrink: 0,
          }}>
            <IconComponent size={compact ? 16 : 20} />
          </div>
          {!compact && <Badge category={tool.category} />}
        </div>

        {/* Name + New badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap',
          marginBottom: compact ? '4px' : '6px',
        }}>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: compact ? '14px' : '16px',
            color: 'var(--text)',
          }}>
            {tool.name}
          </span>
          <NewBadge addedAt={tool.addedAt} />
        </div>

        {/* Description */}
        {!compact && (
          <p style={{
            fontSize: '13px',
            color: 'var(--text-2)',
            lineHeight: 1.5,
            margin: 0,
          }}>
            {tool.description}
          </p>
        )}
      </div>
    </Link>
  )
}
