import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import LiveBadge from '@/components/ui/LiveBadge'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'
import { apiCache } from '@/lib/apiCache'

async function cachedFetch(url, ttl = 600) {
  const cached = apiCache.get(url)
  if (cached) return cached
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  apiCache.set(url, data, ttl)
  return data
}

function aqiLabel(aqi) {
  if (aqi === 1) return { text: 'Good', color: '#22c55e' }
  if (aqi === 2) return { text: 'Fair', color: '#84cc16' }
  if (aqi === 3) return { text: 'Moderate', color: '#eab308' }
  if (aqi === 4) return { text: 'Poor', color: '#f97316' }
  return { text: 'Very Poor', color: '#ef4444' }
}

export default function AirQualityChecker() {
  const [city, setCity] = useState('')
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
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.trim())}&count=1`
      const geo = await cachedFetch(geoUrl, 86400)
      if (!geo.results?.length) { setError('not_found'); return }
      const loc = geo.results[0]
      setLocName(`${loc.name}, ${loc.country}`)
      const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${loc.latitude}&longitude=${loc.longitude}&current=european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,ozone`
      const aq = await cachedFetch(aqUrl, 600)
      setResult(aq.current)
    } catch (err) {
      setError('network')
    } finally {
      setLoading(false)
    }
  }

  const aqi = result ? aqiLabel(result.european_aqi) : null

  return (
    <ToolWrapper slug="air-quality-checker">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <LiveBadge label="Live air quality" />
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none',
          }}
          placeholder="Enter city name (e.g. Delhi, Beijing)"
          value={city}
          onChange={e => setCity(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && search()}
        />
        <button
          onClick={search}
          disabled={!city.trim() || loading}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '10px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Check
        </button>
      </div>

      {loading && <ApiLoadingState rows={3} label="Fetching air quality…" />}
      {error && <ApiErrorState type={error} onRetry={search} />}

      {result && aqi && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '24px',
        }}>
          <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '8px' }}>{locName}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{
              width: '56px', height: '56px', borderRadius: '50%',
              background: aqi.color + '22', border: `3px solid ${aqi.color}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '20px', fontWeight: 700, color: aqi.color,
            }}>
              {result.european_aqi}
            </div>
            <div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: aqi.color }}>{aqi.text}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>European AQI</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '12px' }}>
            {[
              { label: 'PM2.5', value: result.pm2_5, unit: 'µg/m³' },
              { label: 'PM10', value: result.pm10, unit: 'µg/m³' },
              { label: 'NO₂', value: result.nitrogen_dioxide, unit: 'µg/m³' },
              { label: 'Ozone', value: result.ozone, unit: 'µg/m³' },
              { label: 'CO', value: result.carbon_monoxide, unit: 'µg/m³' },
            ].map(p => (
              <div key={p.label} style={{
                background: 'var(--surface)', borderRadius: 'var(--radius)',
                padding: '10px', border: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{p.label}</div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text)' }}>
                  {p.value?.toFixed(1)} <span style={{ fontSize: '10px' }}>{p.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
