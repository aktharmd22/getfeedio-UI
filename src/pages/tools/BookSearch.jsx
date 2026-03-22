import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function BookSearch() {
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState('')

  const { data, loading, error, fetch: search } = useApi({
    url: () => `https://openlibrary.org/search.json?q=${encodeURIComponent(searched)}&limit=10&fields=title,author_name,first_publish_year,number_of_pages_median,cover_i,subject,language`,
    ttl: 3600,
    transform: raw => raw.docs,
  })

  useEffect(() => { if (searched) search() }, [searched])

  const go = () => {
    if (!query.trim()) return
    setSearched(query.trim())
  }

  return (
    <ToolWrapper slug="book-search">
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none',
          }}
          placeholder="Search books (e.g. Atomic Habits, Harry Potter)"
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

      {loading && <ApiLoadingState rows={4} label="Searching Open Library…" />}
      {error && <ApiErrorState type={error} onRetry={go} />}

      {data && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-3)' }}>
            Showing top {data.length} results for "{searched}"
          </div>
          {data.length === 0 && (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-3)', background: 'var(--surface-2)', borderRadius: 'var(--radius)' }}>
              No books found.
            </div>
          )}
          {data.map((book, i) => (
            <div key={i} style={{
              display: 'flex', gap: '12px',
              padding: '14px', background: 'var(--surface-2)',
              borderRadius: 'var(--radius)', border: '1px solid var(--border)',
              alignItems: 'flex-start',
            }}>
              {book.cover_i ? (
                <img
                  src={`https://covers.openlibrary.org/b/id/${book.cover_i}-S.jpg`}
                  alt={book.title}
                  style={{ width: '48px', height: '64px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }}
                />
              ) : (
                <div style={{
                  width: '48px', height: '64px', background: 'var(--surface)',
                  borderRadius: '4px', flexShrink: 0, display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: '20px', color: 'var(--text-3)',
                }}>📚</div>
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)' }}>{book.title}</div>
                {book.author_name?.length > 0 && (
                  <div style={{ fontSize: '13px', color: 'var(--text-2)', marginTop: '2px' }}>
                    by {book.author_name.slice(0, 2).join(', ')}
                  </div>
                )}
                <div style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '12px', color: 'var(--text-3)', flexWrap: 'wrap' }}>
                  {book.first_publish_year && <span>First published: {book.first_publish_year}</span>}
                  {book.number_of_pages_median && <span>{book.number_of_pages_median} pages</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </ToolWrapper>
  )
}
