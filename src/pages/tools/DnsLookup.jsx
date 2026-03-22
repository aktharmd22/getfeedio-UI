import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'
import { apiCache } from '@/lib/apiCache'

const TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'SOA']
const TYPE_CODES = { A:1, AAAA:28, CNAME:5, MX:15, NS:2, TXT:16, SOA:6 }

async function cachedFetch(url, ttl = 300) {
  const cached = apiCache.get(url)
  if (cached) return cached
  const res = await fetch(url, { headers: { accept: 'application/dns-json' } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  apiCache.set(url, data, ttl)
  return data
}

export default function DnsLookup() {
  const [domain, setDomain] = useState('')
  const [type, setType] = useState('A')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const lookup = async () => {
    if (!domain.trim()) return
    setLoading(true)
    setError(null)
    setResults(null)
    try {
      const url = `https://dns.google/resolve?name=${encodeURIComponent(domain.trim())}&type=${type}`
      const data = await cachedFetch(url)
      setResults(data)
    } catch {
      setError('network')
    } finally {
      setLoading(false)
    }
  }

  const statusText = (s) => {
    const names = { 0:'NOERROR', 1:'FORMERR', 2:'SERVFAIL', 3:'NXDOMAIN', 4:'NOTIMP', 5:'REFUSED' }
    return names[s] || `Status ${s}`
  }

  return (
    <ToolWrapper slug="dns-lookup">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'flex-end', marginBottom: '16px' }}>
        <div style={{ flex: 1, minWidth: '180px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Domain name</div>
          <input
            style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 12px',
              color: 'var(--text)', fontSize: '14px', width: '100%', outline: 'none', boxSizing: 'border-box',
              fontFamily: 'monospace',
            }}
            placeholder="e.g. google.com"
            value={domain}
            onChange={e => setDomain(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && lookup()}
          />
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Record type</div>
          <select
            value={type}
            onChange={e => setType(e.target.value)}
            style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 12px',
              color: 'var(--text)', fontSize: '14px',
            }}
          >
            {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <button
          onClick={lookup}
          disabled={!domain.trim() || loading}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Lookup
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
        {TYPES.map(t => (
          <button
            key={t}
            onClick={() => setType(t)}
            style={{
              padding: '3px 10px', fontSize: '11px', border: '1px solid var(--border)',
              borderRadius: '4px', cursor: 'pointer', fontFamily: 'monospace',
              background: type === t ? 'var(--brand)' : 'var(--surface-2)',
              color: type === t ? '#fff' : 'var(--text-2)',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {loading && <ApiLoadingState rows={2} label="Querying DNS…" />}
      {error && <ApiErrorState type={error} onRetry={lookup} />}

      {results && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        }}>
          <div style={{
            display: 'flex', gap: '16px', padding: '12px 16px',
            borderBottom: '1px solid var(--border)', fontSize: '13px', flexWrap: 'wrap',
          }}>
            <span style={{ color: results.Status === 0 ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
              {statusText(results.Status)}
            </span>
            <span style={{ color: 'var(--text-3)' }}>
              {domain} · {type} records
            </span>
            {results.TC && <span style={{ color: '#f97316' }}>TRUNCATED</span>}
          </div>
          {results.Answer?.length > 0 ? (
            <div>
              {results.Answer.map((r, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '1fr auto auto',
                  gap: '12px', padding: '10px 16px',
                  borderBottom: '1px solid var(--border)', alignItems: 'center',
                  fontFamily: 'monospace', fontSize: '13px',
                }}>
                  <span style={{ color: 'var(--text)', wordBreak: 'break-all' }}>{r.data}</span>
                  <span style={{ color: 'var(--text-3)', whiteSpace: 'nowrap' }}>TTL {r.TTL}s</span>
                  <span style={{ color: 'var(--brand)' }}>{TYPES.find(t => TYPE_CODES[t] === r.type) || r.type}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '20px', color: 'var(--text-3)', textAlign: 'center' }}>
              No {type} records found for {domain}
            </div>
          )}
          {results.Authority?.length > 0 && (
            <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border)', fontSize: '12px', color: 'var(--text-3)' }}>
              Authority: {results.Authority.map(a => a.data).join(', ')}
            </div>
          )}
        </div>
      )}
    </ToolWrapper>
  )
}
