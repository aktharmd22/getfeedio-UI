import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'

const COMMON = [
  { code: 200, name: 'OK', desc: 'Request succeeded.' },
  { code: 201, name: 'Created', desc: 'Resource created successfully.' },
  { code: 204, name: 'No Content', desc: 'Success with no response body.' },
  { code: 301, name: 'Moved Permanently', desc: 'Resource permanently redirected.' },
  { code: 302, name: 'Found', desc: 'Resource temporarily redirected.' },
  { code: 400, name: 'Bad Request', desc: 'Server cannot process the request due to client error.' },
  { code: 401, name: 'Unauthorized', desc: 'Authentication required.' },
  { code: 403, name: 'Forbidden', desc: 'Server refuses to authorize the request.' },
  { code: 404, name: 'Not Found', desc: 'Resource not found.' },
  { code: 408, name: 'Request Timeout', desc: 'Server timed out waiting for the request.' },
  { code: 409, name: 'Conflict', desc: 'Request conflicts with current state.' },
  { code: 422, name: 'Unprocessable Entity', desc: 'Semantic errors in the request.' },
  { code: 429, name: 'Too Many Requests', desc: 'Rate limit exceeded.' },
  { code: 500, name: 'Internal Server Error', desc: 'Server encountered an unexpected condition.' },
  { code: 502, name: 'Bad Gateway', desc: 'Upstream server returned invalid response.' },
  { code: 503, name: 'Service Unavailable', desc: 'Server temporarily unable to handle requests.' },
  { code: 504, name: 'Gateway Timeout', desc: 'Upstream server timed out.' },
]

function codeColor(code) {
  if (code < 300) return '#22c55e'
  if (code < 400) return '#3b82f6'
  if (code < 500) return '#f97316'
  return '#ef4444'
}

function codeBg(code) { return codeColor(code) + '18' }

export default function HttpStatusTester() {
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState(null)

  const filtered = COMMON.filter(s =>
    !filter ||
    String(s.code).includes(filter) ||
    s.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <ToolWrapper slug="http-status-tester">
      <div style={{ marginBottom: '16px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', width: '100%', outline: 'none', boxSizing: 'border-box',
          }}
          placeholder="Filter by code or name (e.g. 404, unauthorized)"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
        {['2xx','3xx','4xx','5xx'].map(g => {
          const prefix = g[0]
          return (
            <button
              key={g}
              onClick={() => setFilter(filter === prefix ? '' : prefix)}
              style={{
                padding: '4px 12px', fontSize: '12px', border: '1px solid var(--border)',
                borderRadius: '20px', cursor: 'pointer',
                background: filter === prefix ? codeColor(parseInt(prefix + '00')) : 'var(--surface-2)',
                color: filter === prefix ? '#fff' : 'var(--text-2)',
              }}
            >
              {g}
            </button>
          )
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {filtered.map(s => (
          <div
            key={s.code}
            onClick={() => setSelected(selected?.code === s.code ? null : s)}
            style={{
              background: selected?.code === s.code ? codeBg(s.code) : 'var(--surface-2)',
              border: `1px solid ${selected?.code === s.code ? codeColor(s.code) : 'var(--border)'}`,
              borderRadius: 'var(--radius)', padding: '10px 14px',
              cursor: 'pointer', transition: 'all 0.15s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                minWidth: '48px', fontSize: '15px', fontWeight: 700,
                fontFamily: 'monospace', color: codeColor(s.code),
              }}>
                {s.code}
              </span>
              <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)' }}>{s.name}</span>
            </div>
            {selected?.code === s.code && (
              <div style={{ marginTop: '8px', fontSize: '13px', color: 'var(--text-2)', paddingLeft: '60px' }}>
                {s.desc}
              </div>
            )}
          </div>
        ))}
      </div>
    </ToolWrapper>
  )
}
