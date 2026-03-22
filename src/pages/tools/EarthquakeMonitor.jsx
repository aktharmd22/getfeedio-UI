import React, { useEffect, useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import LiveBadge from '@/components/ui/LiveBadge'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

const FEEDS = {
  '1h': 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_hour.geojson',
  '24h': 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
  '7d': 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson',
}

function magColor(mag) {
  if (mag >= 7) return '#ef4444'
  if (mag >= 5) return '#f97316'
  if (mag >= 3) return '#eab308'
  return '#22c55e'
}

export default function EarthquakeMonitor() {
  const [period, setPeriod] = useState('24h')

  const { data, loading, error, fetch: load } = useApi({
    url: () => FEEDS[period],
    ttl: 300,
    transform: raw => raw.features?.slice(0, 20).map(f => ({
      id: f.id,
      mag: f.properties.mag,
      place: f.properties.place,
      time: new Date(f.properties.time).toLocaleString(),
      depth: f.geometry.coordinates[2],
      url: f.properties.url,
    })),
  })

  useEffect(() => { load() }, [period])

  const tabs = [{ k: '1h', label: 'Last Hour' }, { k: '24h', label: 'Last 24h' }, { k: '7d', label: 'Last 7 Days' }]

  return (
    <ToolWrapper slug="earthquake-monitor">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
        <LiveBadge label="USGS live data" />
        <div style={{ display: 'flex', gap: '6px' }}>
          {tabs.map(t => (
            <button
              key={t.k}
              onClick={() => setPeriod(t.k)}
              style={{
                padding: '5px 12px', fontSize: '12px', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', cursor: 'pointer',
                background: period === t.k ? 'var(--brand)' : 'var(--surface-2)',
                color: period === t.k ? '#fff' : 'var(--text-2)',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <ApiLoadingState rows={5} label="Fetching earthquake data…" />}
      {error && <ApiErrorState type={error} onRetry={load} />}

      {data && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '4px' }}>
            Showing {data.length} recent earthquakes (M2.5+)
          </div>
          {data.length === 0 && (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-3)', background: 'var(--surface-2)', borderRadius: 'var(--radius)' }}>
              No significant earthquakes in this period.
            </div>
          )}
          {data.map(eq => (
            <div key={eq.id} style={{
              display: 'flex', gap: '12px', alignItems: 'flex-start',
              padding: '12px', background: 'var(--surface-2)',
              borderRadius: 'var(--radius)', border: '1px solid var(--border)',
            }}>
              <div style={{
                minWidth: '48px', height: '48px', borderRadius: '50%',
                background: magColor(eq.mag) + '22',
                border: `2px solid ${magColor(eq.mag)}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '15px', fontWeight: 700, color: magColor(eq.mag), flexShrink: 0,
              }}>
                {eq.mag?.toFixed(1)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text)' }}>{eq.place}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' }}>
                  {eq.time} · Depth: {eq.depth?.toFixed(1)} km
                </div>
              </div>
              <a
                href={eq.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: '11px', color: 'var(--brand)', whiteSpace: 'nowrap', flexShrink: 0 }}
              >
                USGS →
              </a>
            </div>
          ))}
        </div>
      )}
    </ToolWrapper>
  )
}
