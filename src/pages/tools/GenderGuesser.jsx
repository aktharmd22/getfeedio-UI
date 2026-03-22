import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function GenderGuesser() {
  const [name, setName] = useState('')
  const [searched, setSearched] = useState('')

  const { data, loading, error, fetch: guess } = useApi({
    url: () => `https://api.genderize.io/?name=${encodeURIComponent(searched)}`,
    ttl: 3600,
  })

  useEffect(() => { if (searched) guess() }, [searched])

  const go = () => {
    if (!name.trim()) return
    setSearched(name.trim())
  }

  const genderEmoji = data?.gender === 'male' ? '♂️' : data?.gender === 'female' ? '♀️' : '⚧'
  const genderColor = data?.gender === 'male' ? '#3b82f6' : data?.gender === 'female' ? '#ec4899' : '#9ca3af'
  const pct = data ? Math.round(data.probability * 100) : 0

  return (
    <ToolWrapper slug="gender-guesser">
      <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '16px', maxWidth: '480px' }}>
        Predicts the gender associated with a first name using statistical data. Purely probabilistic — not deterministic.
      </div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none', maxWidth: '280px',
          }}
          placeholder="Enter a first name"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && go()}
        />
        <button
          onClick={go}
          disabled={!name.trim()}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '10px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Guess
        </button>
      </div>

      {loading && <ApiLoadingState rows={2} label="Predicting gender…" />}
      {error && <ApiErrorState type={error} onRetry={go} />}

      {data && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '28px',
        }}>
          <div style={{ display: 'flex', gap: '32px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '20px' }}>
            <div style={{ fontSize: '56px' }}>{genderEmoji}</div>
            <div>
              <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '4px' }}>Predicted gender for <strong>{data.name}</strong></div>
              <div style={{ fontSize: '32px', fontWeight: 700, color: genderColor, textTransform: 'capitalize' }}>
                {data.gender ?? 'Unknown'}
              </div>
              <div style={{ fontSize: '14px', color: 'var(--text-3)' }}>{pct}% probability · {data.count?.toLocaleString()} records</div>
            </div>
          </div>
          {data.gender && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: '#3b82f6' }}>♂ Male</span>
                <span style={{ color: '#ec4899' }}>Female ♀</span>
              </div>
              <div style={{ height: '10px', background: '#ec489944', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', background: '#3b82f6',
                  width: `${data.gender === 'male' ? pct : 100 - pct}%`,
                  transition: 'width 0.5s ease',
                }} />
              </div>
            </>
          )}
        </div>
      )}
    </ToolWrapper>
  )
}
