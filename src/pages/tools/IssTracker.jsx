import React, { useState, useEffect, useRef } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import LiveBadge from '@/components/ui/LiveBadge'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function IssTracker() {
  const [pos, setPos] = useState(null)
  const [trail, setTrail] = useState([])
  const [error, setError] = useState(null)
  const [crew, setCrew] = useState([])
  const timerRef = useRef(null)

  const fetchPos = async () => {
    try {
      const res = await fetch('http://api.open-notify.org/iss-now.json')
      if (!res.ok) throw new Error('fetch failed')
      const data = await res.json()
      const p = { lat: parseFloat(data.iss_position.latitude), lon: parseFloat(data.iss_position.longitude) }
      setPos(p)
      setTrail(prev => [...prev.slice(-19), p])
    } catch {
      setError('network')
    }
  }

  const fetchCrew = async () => {
    try {
      const res = await fetch('http://api.open-notify.org/astros.json')
      if (!res.ok) return
      const data = await res.json()
      setCrew(data.people?.filter(p => p.craft === 'ISS') || [])
    } catch {}
  }

  useEffect(() => {
    fetchPos()
    fetchCrew()
    timerRef.current = setInterval(fetchPos, 5000)
    return () => clearInterval(timerRef.current)
  }, [])

  const mapLat = lat => (90 - lat) / 180 * 100
  const mapLon = lon => (lon + 180) / 360 * 100

  return (
    <ToolWrapper slug="iss-tracker">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <LiveBadge label="Live ISS tracking" />
        <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>Updates every 5 seconds</span>
      </div>

      {error && <ApiErrorState type={error} onRetry={fetchPos} />}

      {/* Simple map visualization */}
      <div style={{
        position: 'relative', width: '100%', paddingBottom: '50%',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
        borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '16px',
        border: '1px solid var(--border)',
      }}>
        {/* Grid lines */}
        {[25, 50, 75].map(p => (
          <React.Fragment key={p}>
            <div style={{ position: 'absolute', left: `${p}%`, top: 0, bottom: 0, borderLeft: '1px solid rgba(255,255,255,0.05)' }} />
            <div style={{ position: 'absolute', top: `${p}%`, left: 0, right: 0, borderTop: '1px solid rgba(255,255,255,0.05)' }} />
          </React.Fragment>
        ))}
        {/* Equator */}
        <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, borderTop: '1px solid rgba(255,255,255,0.15)' }} />

        {/* Trail dots */}
        {trail.map((p, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: `${mapLon(p.lon)}%`, top: `${mapLat(p.lat)}%`,
            width: '4px', height: '4px', borderRadius: '50%',
            background: '#22c55e', opacity: (i + 1) / trail.length * 0.6,
            transform: 'translate(-50%, -50%)',
          }} />
        ))}

        {/* ISS marker */}
        {pos && (
          <div style={{
            position: 'absolute',
            left: `${mapLon(pos.lon)}%`, top: `${mapLat(pos.lat)}%`,
            transform: 'translate(-50%, -50%)',
            fontSize: '20px', filter: 'drop-shadow(0 0 6px #22c55e)',
            zIndex: 10,
          }}>
            🛸
          </div>
        )}

        {/* Coordinate labels */}
        <div style={{ position: 'absolute', top: '4px', left: '8px', fontSize: '9px', color: 'rgba(255,255,255,0.3)' }}>90°N</div>
        <div style={{ position: 'absolute', bottom: '4px', left: '8px', fontSize: '9px', color: 'rgba(255,255,255,0.3)' }}>90°S</div>
      </div>

      {pos && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '10px', marginBottom: '16px' }}>
          <InfoCard label="Latitude" value={`${pos.lat.toFixed(4)}°`} />
          <InfoCard label="Longitude" value={`${pos.lon.toFixed(4)}°`} />
          <InfoCard label="Altitude" value="~408 km" />
          <InfoCard label="Speed" value="~27,600 km/h" />
        </div>
      )}

      {crew.length > 0 && (
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '8px' }}>
            Current ISS Crew ({crew.length})
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {crew.map(p => (
              <span key={p.name} style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: '20px', padding: '4px 12px', fontSize: '13px', color: 'var(--text)',
              }}>
                👨‍🚀 {p.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}

function InfoCard({ label, value }) {
  return (
    <div style={{
      background: 'var(--surface-2)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '12px',
    }}>
      <div style={{ fontSize: '11px', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text)', fontFamily: 'monospace' }}>{value}</div>
    </div>
  )
}
