import React, { useEffect, useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function RandomQuoteGenerator() {
  const [copied, setCopied] = useState(false)

  const { data, loading, error, fetch: refresh } = useApi({
    url: 'https://zenquotes.io/api/random',
    ttl: 0,
    transform: raw => raw[0],
  })

  useEffect(() => { refresh() }, [])

  const copy = async () => {
    if (!data) return
    await navigator.clipboard.writeText(`"${data.q}" — ${data.a}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolWrapper slug="random-quote-generator">
      <div style={{ minHeight: '160px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {loading && <ApiLoadingState rows={2} label="Fetching quote…" />}
        {error && <ApiErrorState type={error} onRetry={refresh} />}

        {data && !loading && (
          <div style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '32px',
            position: 'relative',
          }}>
            <div style={{
              fontSize: '48px', color: 'var(--brand)', opacity: 0.3,
              position: 'absolute', top: '12px', left: '20px', lineHeight: 1,
            }}>
              "
            </div>
            <p style={{
              fontSize: '20px', lineHeight: 1.6, color: 'var(--text)',
              margin: '0 0 16px', fontStyle: 'italic', paddingLeft: '8px',
            }}>
              {data.q}
            </p>
            <div style={{ fontSize: '14px', color: 'var(--text-3)', fontWeight: 500 }}>
              — {data.a}
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
        <button
          onClick={refresh}
          disabled={loading}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          New Quote
        </button>
        {data && (
          <button
            onClick={copy}
            style={{
              background: 'none', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 16px',
              fontSize: '14px', color: 'var(--text-2)', cursor: 'pointer',
            }}
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        )}
      </div>
    </ToolWrapper>
  )
}
