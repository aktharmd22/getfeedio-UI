import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function WikipediaSummary() {
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState('')

  const { data, loading, error, fetch: lookup } = useApi({
    url: () => `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(searched)}`,
    ttl: 86400,
  })

  useEffect(() => { if (searched) lookup() }, [searched])

  const go = () => {
    if (!query.trim()) return
    setSearched(query.trim())
  }

  return (
    <ToolWrapper slug="wikipedia-summary">
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none',
          }}
          placeholder="Search Wikipedia (e.g. Black hole, Marie Curie)"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && go()}
        />
        <button
          onClick={go}
          disabled={!query.trim()}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '10px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Search
        </button>
      </div>

      {loading && <ApiLoadingState rows={5} label="Fetching Wikipedia summary…" />}
      {error === 'not_found' && <ApiErrorState type="not_found" />}
      {error && error !== 'not_found' && <ApiErrorState type={error} onRetry={go} />}

      {data && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        }}>
          <div style={{ display: 'flex', gap: '16px', padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
            {data.thumbnail?.source && (
              <img
                src={data.thumbnail.source}
                alt={data.title}
                style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: 'var(--radius)', flexShrink: 0 }}
              />
            )}
            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: '20px', color: 'var(--text)' }}>{data.title}</h2>
              {data.description && (
                <div style={{ fontSize: '13px', color: 'var(--text-3)', fontStyle: 'italic' }}>{data.description}</div>
              )}
            </div>
          </div>
          <div style={{ padding: '20px 24px' }}>
            <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.7, color: 'var(--text-2)' }}>
              {data.extract}
            </p>
            {data.content_urls?.desktop?.page && (
              <a
                href={data.content_urls.desktop.page}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-block', marginTop: '16px', fontSize: '13px', color: 'var(--brand)' }}
              >
                Read full article on Wikipedia →
              </a>
            )}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
