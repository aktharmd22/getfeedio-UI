import React, { useState, useMemo } from 'react'
import { Helmet } from 'react-helmet-async'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { ToolCard } from '@/components/tools/ToolCard'
import { TOOLS, CATEGORIES } from '@/lib/constants'

export default function AllTools() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const activeCategory = searchParams.get('cat') || 'all'

  const filtered = useMemo(() => {
    let tools = TOOLS
    if (activeCategory !== 'all') {
      tools = tools.filter((t) => t.category === activeCategory)
    }
    if (query.trim()) {
      const q = query.toLowerCase()
      tools = tools.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      )
    }
    return tools
  }, [activeCategory, query])

  const setCategory = (cat) => {
    if (cat === 'all') {
      setSearchParams({})
    } else {
      setSearchParams({ cat })
    }
  }

  return (
    <>
      <Helmet>
        <title>All Free Online Tools — GetFeedio</title>
        <meta name="description" content="Browse all 15 free online tools: word counter, JSON formatter, QR code generator, password generator, and more. No signup required." />
        <link rel="canonical" href="https://getfeedio.com/tools" />
      </Helmet>

      <div className="page-content">
        <div className="container">
          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ marginBottom: '8px', fontSize: 'clamp(22px, 4vw, 36px)' }}>All Tools</h1>
            <p style={{ color: 'var(--text-2)', fontSize: '16px' }}>
              {TOOLS.length} free tools. No signup required.
            </p>
          </div>

          {/* Search */}
          <div style={{
            position: 'relative', marginBottom: '24px', maxWidth: '480px',
          }}>
            <Search size={16} style={{
              position: 'absolute', left: '12px', top: '50%',
              transform: 'translateY(-50%)', color: 'var(--text-3)',
              pointerEvents: 'none',
            }} />
            <input
              type="text"
              placeholder="Search tools..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                width: '100%',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                padding: '10px 14px 10px 38px',
                color: 'var(--text)',
                fontSize: '14px',
                outline: 'none',
                transition: 'border-color 150ms ease',
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          {/* Category tabs */}
          <div style={{
            display: 'flex', gap: '8px', marginBottom: '28px',
            flexWrap: 'wrap',
          }}>
            <CategoryTab
              label="All tools" count={TOOLS.length}
              active={activeCategory === 'all'}
              onClick={() => setCategory('all')}
            />
            {Object.entries(CATEGORIES).map(([key, cat]) => (
              <CategoryTab
                key={key}
                label={cat.label}
                count={TOOLS.filter((t) => t.category === key).length}
                active={activeCategory === key}
                color={cat.color}
                onClick={() => setCategory(key)}
              />
            ))}
          </div>

          {/* Grid */}
          {filtered.length > 0 ? (
            <div className="tools-grid">
              {filtered.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          ) : (
            <div style={{
              textAlign: 'center', padding: '60px 20px',
              color: 'var(--text-3)', fontSize: '15px',
            }}>
              No tools found for "{query}".
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function CategoryTab({ label, count, active, color, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: '7px 14px', borderRadius: 'var(--radius)',
        border: `1px solid ${active ? (color || 'var(--brand)') : 'var(--border)'}`,
        background: active ? `${color || 'var(--brand)'}18` : 'transparent',
        color: active ? (color || 'var(--brand)') : 'var(--text-2)',
        fontSize: '13px', fontWeight: 500, cursor: 'pointer',
        transition: 'all 150ms ease', whiteSpace: 'nowrap',
      }}
    >
      {label}
      <span style={{
        background: active ? `${color || 'var(--brand)'}30` : 'var(--surface-3)',
        color: active ? (color || 'var(--brand)') : 'var(--text-3)',
        borderRadius: '10px', padding: '1px 7px', fontSize: '11px', fontWeight: 600,
      }}>
        {count}
      </span>
    </button>
  )
}
