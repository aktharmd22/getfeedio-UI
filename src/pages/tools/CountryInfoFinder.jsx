import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function CountryInfoFinder() {
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState('')

  const { data, loading, error, fetch: search } = useApi({
    url: () => `https://restcountries.com/v3.1/name/${encodeURIComponent(searched)}?fullText=false`,
    ttl: 86400,
    transform: raw => raw[0],
  })

  useEffect(() => { if (searched) search() }, [searched])

  const go = () => {
    if (!query.trim()) return
    setSearched(query.trim())
  }

  const c = data

  return (
    <ToolWrapper slug="country-info-finder">
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none',
          }}
          placeholder="Enter country name (e.g. Japan, Brazil)"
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

      {loading && <ApiLoadingState rows={4} label="Looking up country…" />}
      {error && <ApiErrorState type={error} onRetry={go} />}

      {c && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '16px',
            padding: '20px 24px', borderBottom: '1px solid var(--border)',
          }}>
            <span style={{ fontSize: '48px' }}>{c.flag}</span>
            <div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)' }}>
                {c.name?.common}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-3)' }}>{c.name?.official}</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
            {[
              { label: 'Capital', value: c.capital?.join(', ') },
              { label: 'Region', value: `${c.region} · ${c.subregion}` },
              { label: 'Population', value: c.population?.toLocaleString() },
              { label: 'Area', value: c.area ? `${c.area.toLocaleString()} km²` : null },
              { label: 'Currency', value: Object.values(c.currencies || {})[0]?.name },
              { label: 'Language', value: Object.values(c.languages || {}).slice(0, 2).join(', ') },
              { label: 'Timezone', value: c.timezones?.[0] },
              { label: 'Calling Code', value: `+${c.idd?.root?.replace('+', '')}${c.idd?.suffixes?.[0] ?? ''}` },
              { label: 'Drives on', value: c.car?.side },
              { label: 'UN Member', value: c.unMember ? 'Yes' : 'No' },
            ].filter(f => f.value).map(f => (
              <div key={f.label} style={{
                padding: '12px 20px', borderBottom: '1px solid var(--border)',
                borderRight: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: '11px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>
                  {f.label}
                </div>
                <div style={{ fontSize: '14px', color: 'var(--text)', fontWeight: 500 }}>{f.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
