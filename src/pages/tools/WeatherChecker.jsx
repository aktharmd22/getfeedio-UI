import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import LiveBadge from '@/components/ui/LiveBadge'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'
import { apiCache } from '@/lib/apiCache'

const WMO = {
  0:'Clear sky',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',
  45:'Foggy',48:'Icy fog',51:'Light drizzle',53:'Drizzle',55:'Heavy drizzle',
  61:'Slight rain',63:'Rain',65:'Heavy rain',71:'Slight snow',73:'Snow',75:'Heavy snow',
  80:'Rain showers',81:'Showers',82:'Violent showers',95:'Thunderstorm',99:'Severe thunderstorm',
}

async function cachedFetch(url, ttl = 600) {
  const cached = apiCache.get(url)
  if (cached) return cached
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  apiCache.set(url, data, ttl)
  return data
}

export default function WeatherChecker() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [locName, setLocName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const search = async () => {
    if (!city.trim()) return
    setLoading(true)
    setError(null)
    setWeather(null)
    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.trim())}&count=1`
      const geo = await cachedFetch(geoUrl, 86400)
      if (!geo.results?.length) { setError('not_found'); return }
      const loc = geo.results[0]
      setLocName(`${loc.name}, ${loc.country}`)
      const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,apparent_temperature&wind_speed_unit=kmh`
      const w = await cachedFetch(wUrl, 600)
      setWeather(w.current)
    } catch (err) {
      setError(err.message?.includes('404') ? 'not_found' : 'network')
    } finally {
      setLoading(false)
    }
  }

  const inpStyle = {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '10px 14px',
    color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none',
  }

  return (
    <ToolWrapper slug="weather-checker">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <LiveBadge label="Live weather" />
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={inpStyle}
          placeholder="Enter city name (e.g. Mumbai, London)"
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
            fontSize: '14px', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap',
          }}
        >
          Check
        </button>
      </div>

      {loading && <ApiLoadingState rows={3} label="Fetching weather…" />}
      {error && <ApiErrorState type={error} onRetry={search} />}

      {weather && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '24px',
        }}>
          <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '4px' }}>{locName}</div>
          <div style={{ fontSize: '48px', fontWeight: 700, color: 'var(--text)', lineHeight: 1.1 }}>
            {Math.round(weather.temperature_2m)}°C
          </div>
          <div style={{ fontSize: '16px', color: 'var(--text-2)', margin: '6px 0 16px' }}>
            {WMO[weather.weather_code] ?? 'Unknown'}
          </div>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            <Stat label="Feels like" value={`${Math.round(weather.apparent_temperature)}°C`} />
            <Stat label="Humidity" value={`${weather.relative_humidity_2m}%`} />
            <Stat label="Wind" value={`${weather.wind_speed_10m} km/h`} />
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{label}</div>
      <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text)' }}>{value}</div>
    </div>
  )
}
