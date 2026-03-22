import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'
import { apiCache } from '@/lib/apiCache'

async function cachedFetch(url, ttl = 86400) {
  const cached = apiCache.get(url)
  if (cached) return cached
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  apiCache.set(url, data, ttl)
  return data
}

export default function SunriseSunset() {
  const [city, setCity] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [result, setResult] = useState(null)
  const [locName, setLocName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const search = async () => {
    if (!city.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const geo = await cachedFetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.trim())}&count=1`
      )
      if (!geo.results?.length) { setError('not_found'); return }
      const loc = geo.results[0]
      setLocName(`${loc.name}, ${loc.country}`)
      const sun = await cachedFetch(
        `https://api.sunrise-sunset.org/json?lat=${loc.latitude}&lng=${loc.longitude}&date=${date}&formatted=0`
      )
      if (sun.status !== 'OK') { setError('network'); return }
      setResult(sun.results)
    } catch {
      setError('network')
    } finally {
      setLoading(false)
    }
  }

  function fmtUTC(iso) {
    if (!iso || iso === '1970-01-01T00:00:01+00:00') return 'N/A'
    return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
  }

  function duration(secs) {
    const h = Math.floor(secs / 3600)
    const m = Math.floor((secs % 3600) / 60)
    return `${h}h ${m}m`
  }

  return (
    <ToolWrapper slug="sunrise-sunset">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-end', marginBottom: '20px' }}>
        <div style={{ flex: 1, minWidth: '180px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>City</div>
          <input
            style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 12px',
              color: 'var(--text)', fontSize: '14px', width: '100%', outline: 'none', boxSizing: 'border-box',
            }}
            placeholder="e.g. New York, Tokyo"
            value={city}
            onChange={e => setCity(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && search()}
          />
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Date</div>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 12px',
              color: 'var(--text)', fontSize: '14px',
            }}
          />
        </div>
        <button
          onClick={search}
          disabled={!city.trim() || loading}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Check
        </button>
      </div>

      {loading && <ApiLoadingState rows={3} label="Fetching sun data…" />}
      {error && <ApiErrorState type={error} onRetry={search} />}

      {result && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontSize: '13px', color: 'var(--text-3)' }}>
            {locName} · {date}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
            {[
              { icon: '🌅', label: 'Sunrise', value: fmtUTC(result.sunrise) },
              { icon: '🌇', label: 'Sunset', value: fmtUTC(result.sunset) },
              { icon: '☀️', label: 'Solar Noon', value: fmtUTC(result.solar_noon) },
              { icon: '⏱', label: 'Day Length', value: duration(result.day_length) },
              { icon: '🌄', label: 'Civil Dawn', value: fmtUTC(result.civil_twilight_begin) },
              { icon: '🌆', label: 'Civil Dusk', value: fmtUTC(result.civil_twilight_end) },
            ].map(item => (
              <div key={item.label} style={{
                padding: '16px 20px', borderBottom: '1px solid var(--border)', borderRight: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: '20px', marginBottom: '4px' }}>{item.icon}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</div>
                <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text)' }}>{item.value}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: '10px 20px', fontSize: '11px', color: 'var(--text-3)' }}>
            Times shown in UTC
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
