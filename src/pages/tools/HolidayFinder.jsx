import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

const COUNTRIES = [
  { code: 'US', name: 'United States' }, { code: 'IN', name: 'India' },
  { code: 'GB', name: 'United Kingdom' }, { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' }, { code: 'JP', name: 'Japan' },
  { code: 'CA', name: 'Canada' }, { code: 'AU', name: 'Australia' },
  { code: 'BR', name: 'Brazil' }, { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' }, { code: 'MX', name: 'Mexico' },
  { code: 'CN', name: 'China' }, { code: 'RU', name: 'Russia' },
  { code: 'ZA', name: 'South Africa' }, { code: 'NG', name: 'Nigeria' },
  { code: 'SG', name: 'Singapore' }, { code: 'MY', name: 'Malaysia' },
]

export default function HolidayFinder() {
  const [country, setCountry] = useState('IN')
  const [year, setYear] = useState(new Date().getFullYear())

  const { data, loading, error, fetch: load } = useApi({
    url: () => `https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`,
    ttl: 86400,
  })

  const go = () => load()

  const selStyle = {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '8px 12px',
    color: 'var(--text)', fontSize: '14px',
  }

  return (
    <ToolWrapper slug="holiday-finder">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-end', marginBottom: '20px' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Country</div>
          <select value={country} onChange={e => setCountry(e.target.value)} style={selStyle}>
            {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Year</div>
          <select value={year} onChange={e => setYear(Number(e.target.value))} style={selStyle}>
            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <button
          onClick={go}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Find Holidays
        </button>
      </div>

      {loading && <ApiLoadingState rows={6} label="Loading holidays…" />}
      {error && <ApiErrorState type={error} onRetry={go} />}

      {data && !loading && (
        <div>
          <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '10px' }}>
            {data.length} public holidays in {COUNTRIES.find(c => c.code === country)?.name} ({year})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {data.map((h, i) => {
              const d = new Date(h.date)
              const isPast = d < new Date()
              return (
                <div key={i} style={{
                  display: 'flex', gap: '16px', alignItems: 'center',
                  padding: '10px 14px', borderRadius: 'var(--radius)',
                  background: 'var(--surface-2)', opacity: isPast ? 0.6 : 1,
                }}>
                  <div style={{ minWidth: '90px', fontSize: '13px', fontFamily: 'monospace', color: 'var(--brand)' }}>
                    {h.date}
                  </div>
                  <div style={{ flex: 1, fontSize: '14px', color: 'var(--text)', fontWeight: 500 }}>
                    {h.localName || h.name}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>
                    {d.toLocaleDateString('en-US', { weekday: 'short' })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
