import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

const TYPES = ['', 'education', 'recreational', 'social', 'diy', 'charity', 'cooking', 'relaxation', 'music', 'busywork']
const PARTICIPANT_OPTS = [0, 1, 2, 3, 4, 5]

export default function ActivityPicker() {
  const [type, setType] = useState('')
  const [participants, setParticipants] = useState(0)

  const { data, loading, error, fetch: pick } = useApi({
    url: () => {
      const p = new URLSearchParams()
      if (type) p.set('type', type)
      if (participants > 0) p.set('participants', participants)
      return `https://bored-api.appbrewery.com/random?${p}`
    },
    ttl: 0,
  })

  const selStyle = {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '8px 12px',
    color: 'var(--text)', fontSize: '14px',
  }

  return (
    <ToolWrapper slug="activity-picker">
      <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '16px' }}>
        Bored? Get a random activity suggestion powered by the Bored API.
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-end', marginBottom: '20px' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Type</div>
          <select value={type} onChange={e => setType(e.target.value)} style={selStyle}>
            {TYPES.map(t => <option key={t} value={t}>{t || 'Any type'}</option>)}
          </select>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Participants</div>
          <select value={participants} onChange={e => setParticipants(Number(e.target.value))} style={selStyle}>
            {PARTICIPANT_OPTS.map(n => <option key={n} value={n}>{n === 0 ? 'Any' : n === 1 ? '1 person' : `${n} people`}</option>)}
          </select>
        </div>
        <button
          onClick={pick}
          disabled={loading}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Surprise Me!
        </button>
      </div>

      {loading && <ApiLoadingState rows={2} label="Finding an activity…" />}
      {error && <ApiErrorState type={error} onRetry={pick} />}

      {data && !loading && !data.error && (
        <div style={{
          background: 'linear-gradient(135deg, var(--surface-2), var(--surface))',
          border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
          padding: '28px',
        }}>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text)', marginBottom: '16px', lineHeight: 1.4 }}>
            🎯 {data.activity}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {[
              { label: 'Type', value: data.type },
              { label: 'Participants', value: data.participants },
              { label: 'Price', value: data.price === 0 ? 'Free' : `${'$'.repeat(Math.ceil(data.price * 3))} (${(data.price * 100).toFixed(0)}%)` },
              { label: 'Accessibility', value: data.accessibility ?? 'N/A' },
              { label: 'Duration', value: data.duration ?? 'N/A' },
            ].map(f => (
              <div key={f.label} style={{
                background: 'var(--surface)', borderRadius: 'var(--radius)', padding: '8px 14px',
                border: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{f.label}</div>
                <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)', textTransform: 'capitalize' }}>
                  {f.value}
                </div>
              </div>
            ))}
          </div>
          {data.link && (
            <a href={data.link} target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-block', marginTop: '14px', fontSize: '13px', color: 'var(--brand)' }}>
              Learn more →
            </a>
          )}
        </div>
      )}
      {data?.error && !loading && (
        <div style={{ padding: '16px', color: 'var(--text-3)', background: 'var(--surface-2)', borderRadius: 'var(--radius)' }}>
          No activities found for these filters. Try changing the type or participant count.
        </div>
      )}
    </ToolWrapper>
  )
}
