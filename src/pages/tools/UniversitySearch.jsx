import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function UniversitySearch() {
  const [name, setName] = useState('')
  const [country, setCountry] = useState('')
  const [searched, setSearched] = useState(null)

  const { data, loading, error, fetch: search } = useApi({
    url: () => {
      const p = new URLSearchParams()
      if (searched?.name) p.set('name', searched.name)
      if (searched?.country) p.set('country', searched.country)
      return `http://universities.hipolabs.com/search?${p}`
    },
    ttl: 3600,
  })

  useEffect(() => { if (searched) search() }, [searched])

  const go = () => {
    if (!name.trim() && !country.trim()) return
    setSearched({ name: name.trim(), country: country.trim() })
  }

  const inpStyle = {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '8px 12px',
    color: 'var(--text)', fontSize: '14px', outline: 'none',
  }

  return (
    <ToolWrapper slug="university-search">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-end', marginBottom: '20px' }}>
        <div style={{ flex: 1, minWidth: '160px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>University name</div>
          <input
            style={{ ...inpStyle, width: '100%', boxSizing: 'border-box' }}
            placeholder="e.g. Harvard, Oxford"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && go()}
          />
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Country (optional)</div>
          <input
            style={{ ...inpStyle, width: '140px' }}
            placeholder="e.g. India"
            value={country}
            onChange={e => setCountry(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && go()}
          />
        </div>
        <button
          onClick={go}
          disabled={!name.trim() && !country.trim()}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Search
        </button>
      </div>

      {loading && <ApiLoadingState rows={4} label="Searching universities…" />}
      {error && <ApiErrorState type={error} onRetry={go} />}

      {data && !loading && (
        <div>
          <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '10px' }}>
            {data.length} results
            {data.length === 200 && ' (showing max 200)'}
          </div>
          {data.length === 0 && (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-3)', background: 'var(--surface-2)', borderRadius: 'var(--radius)' }}>
              No universities found.
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '500px', overflowY: 'auto' }}>
            {data.slice(0, 100).map((u, i) => (
              <div key={i} style={{
                padding: '12px 16px', background: 'var(--surface-2)',
                borderRadius: 'var(--radius)', border: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)' }}>{u.name}</div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '4px', fontSize: '12px', color: 'var(--text-3)', flexWrap: 'wrap' }}>
                  <span>📍 {u.country} ({u['alpha_two_code']})</span>
                  {u.state_province && <span>· {u.state_province}</span>}
                  {u.web_pages?.[0] && (
                    <a
                      href={u.web_pages[0]}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--brand)' }}
                    >
                      Website →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
