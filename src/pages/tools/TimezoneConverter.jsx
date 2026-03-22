import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import LiveBadge from '@/components/ui/LiveBadge'

const ZONES = [
  'UTC','America/New_York','America/Chicago','America/Denver','America/Los_Angeles',
  'America/Sao_Paulo','Europe/London','Europe/Paris','Europe/Berlin','Europe/Moscow',
  'Asia/Dubai','Asia/Kolkata','Asia/Bangkok','Asia/Singapore','Asia/Shanghai',
  'Asia/Tokyo','Asia/Seoul','Australia/Sydney','Pacific/Auckland','Africa/Johannesburg',
]

function formatInZone(date, zone) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      year: 'numeric', month: 'short', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false,
    }).format(date)
  } catch {
    return '—'
  }
}

function getOffset(zone) {
  try {
    const d = new Date()
    const utcOffset = -d.getTimezoneOffset()
    const zoneDate = new Date(d.toLocaleString('en-US', { timeZone: zone }))
    const utcDate = new Date(d.toLocaleString('en-US', { timeZone: 'UTC' }))
    const diff = Math.round((zoneDate - utcDate) / 60000)
    const h = Math.floor(Math.abs(diff) / 60)
    const m = Math.abs(diff) % 60
    return `UTC${diff >= 0 ? '+' : '-'}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  } catch {
    return ''
  }
}

export default function TimezoneConverter() {
  const [now, setNow] = useState(new Date())
  const [from, setFrom] = useState('UTC')
  const [to, setTo] = useState('Asia/Kolkata')
  const [inputTime, setInputTime] = useState('')

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const displayDate = inputTime ? new Date(inputTime) : now
  const isValid = !isNaN(displayDate.getTime())

  const selStyle = {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '8px 12px',
    color: 'var(--text)', fontSize: '14px', width: '100%',
  }

  return (
    <ToolWrapper slug="timezone-converter">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <LiveBadge label="Live clock" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '10px', alignItems: 'flex-end', marginBottom: '24px' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>From</div>
          <select value={from} onChange={e => setFrom(e.target.value)} style={selStyle}>
            {ZONES.map(z => <option key={z} value={z}>{z.replace('_', ' ')}</option>)}
          </select>
        </div>
        <div style={{ fontSize: '20px', color: 'var(--text-3)', paddingBottom: '2px' }}>→</div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>To</div>
          <select value={to} onChange={e => setTo(e.target.value)} style={selStyle}>
            {ZONES.map(z => <option key={z} value={z}>{z.replace('_', ' ')}</option>)}
          </select>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Convert a specific time (optional)</div>
        <input
          type="datetime-local"
          value={inputTime}
          onChange={e => setInputTime(e.target.value)}
          style={{ ...selStyle, width: 'auto' }}
        />
        {inputTime && (
          <button
            onClick={() => setInputTime('')}
            style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: '12px', marginLeft: '8px' }}
          >
            Clear (use current)
          </button>
        )}
      </div>

      {isValid && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {[from, to].map(zone => (
            <div key={zone} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '16px',
            }}>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>
                {zone.replace(/_/g, ' ')}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--brand)', marginBottom: '6px' }}>
                {getOffset(zone)}
              </div>
              <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text)', fontFamily: 'monospace' }}>
                {formatInZone(displayDate, zone)}
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: '24px' }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '10px' }}>All timezones now</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {ZONES.slice(0, 10).map(zone => (
            <div key={zone} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '8px 12px', background: 'var(--surface-2)', borderRadius: 'var(--radius)',
              fontSize: '13px',
            }}>
              <span style={{ color: 'var(--text-2)' }}>{zone.replace(/_/g, ' ')}</span>
              <span style={{ color: 'var(--text)', fontFamily: 'monospace' }}>
                {formatInZone(now, zone).split(',')[1]?.trim()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </ToolWrapper>
  )
}
