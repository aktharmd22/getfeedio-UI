import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function RandomUserGenerator() {
  const [count, setCount] = useState(1)

  const { data, loading, error, fetch: generate } = useApi({
    url: () => `https://randomuser.me/api/?results=${count}&inc=name,email,phone,location,picture,gender,dob,nat`,
    ttl: 0,
    transform: raw => raw.results,
  })

  return (
    <ToolWrapper slug="random-user-generator">
      <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', marginBottom: '20px' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Count</div>
          <select
            value={count}
            onChange={e => setCount(Number(e.target.value))}
            style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 12px',
              color: 'var(--text)', fontSize: '14px',
            }}
          >
            {[1, 3, 5, 10].map(n => <option key={n} value={n}>{n} {n === 1 ? 'user' : 'users'}</option>)}
          </select>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Generate
        </button>
      </div>

      {loading && <ApiLoadingState rows={3} label="Generating users…" />}
      {error && <ApiErrorState type={error} onRetry={generate} />}

      {data && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {data.map((u, i) => (
            <div key={i} style={{
              display: 'flex', gap: '16px', alignItems: 'center',
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '14px',
            }}>
              <img
                src={u.picture.large}
                alt={u.name.first}
                style={{ width: '56px', height: '56px', borderRadius: '50%', flexShrink: 0 }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)' }}>
                  {u.name.title} {u.name.first} {u.name.last}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-3)', marginTop: '2px' }}>{u.email}</div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '4px', fontSize: '12px', color: 'var(--text-3)', flexWrap: 'wrap' }}>
                  <span>{u.phone}</span>
                  <span>{u.location.city}, {u.location.country}</span>
                  <span>Age {u.dob.age}</span>
                  <span>{u.nat}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </ToolWrapper>
  )
}
