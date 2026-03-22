import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function NameAgeGuesser() {
  const [name, setName] = useState('')
  const [searched, setSearched] = useState('')

  const { data, loading, error, fetch: guess } = useApi({
    url: () => `https://api.agify.io/?name=${encodeURIComponent(searched)}`,
    ttl: 3600,
  })

  useEffect(() => { if (searched) guess() }, [searched])

  const go = () => {
    if (!name.trim()) return
    setSearched(name.trim())
  }

  return (
    <ToolWrapper slug="name-age-guesser">
      <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '16px', maxWidth: '480px' }}>
        Predicts the likely age of a person based on their first name using statistical data from millions of records.
      </div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none', maxWidth: '280px',
          }}
          placeholder="Enter a first name (e.g. Emma, Liam)"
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

      {loading && <ApiLoadingState rows={2} label="Predicting age…" />}
      {error && <ApiErrorState type={error} onRetry={go} />}

      {data && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '28px', display: 'flex', gap: '32px', alignItems: 'center', flexWrap: 'wrap',
        }}>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '4px' }}>Name</div>
            <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text)', textTransform: 'capitalize' }}>{data.name}</div>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '4px' }}>Predicted Age</div>
            <div style={{ fontSize: '48px', fontWeight: 700, color: 'var(--brand)', lineHeight: 1 }}>
              {data.age ?? '—'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '4px' }}>Sample Size</div>
            <div style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text)' }}>
              {data.count?.toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {data && data.age == null && !loading && (
        <div style={{ marginTop: '8px', fontSize: '13px', color: 'var(--text-3)' }}>
          Not enough data to predict age for this name.
        </div>
      )}
    </ToolWrapper>
  )
}
