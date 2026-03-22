import React, { useEffect, useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function AdviceGenerator() {
  const [saved, setSaved] = useState([])
  const [copied, setCopied] = useState(false)

  const { data, loading, error, fetch: refresh } = useApi({
    url: 'https://api.adviceslip.com/advice',
    ttl: 0,
    transform: raw => raw.slip,
  })

  useEffect(() => { refresh() }, [])

  const save = () => {
    if (!data) return
    setSaved(prev => [data.advice, ...prev.slice(0, 9)])
  }

  const copy = async () => {
    if (!data) return
    await navigator.clipboard.writeText(data.advice)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ToolWrapper slug="advice-generator">
      <div style={{ minHeight: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center', marginBottom: '16px' }}>
        {loading && <ApiLoadingState rows={2} label="Getting advice…" />}
        {error && <ApiErrorState type={error} onRetry={refresh} />}

        {data && !loading && (
          <div style={{
            background: 'linear-gradient(135deg, var(--surface-2), var(--surface))',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '32px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '11px', color: 'var(--brand)', letterSpacing: '0.1em', fontWeight: 600, marginBottom: '12px' }}>
              ADVICE #{data.id}
            </div>
            <p style={{ fontSize: '20px', lineHeight: 1.6, color: 'var(--text)', margin: 0, fontStyle: 'italic' }}>
              "{data.advice}"
            </p>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={refresh}
          disabled={loading}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          New Advice
        </button>
        {data && (
          <>
            <button
              onClick={save}
              style={{
                background: 'none', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '8px 14px',
                fontSize: '13px', color: 'var(--text-2)', cursor: 'pointer',
              }}
            >
              Save
            </button>
            <button
              onClick={copy}
              style={{
                background: 'none', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '8px 14px',
                fontSize: '13px', color: 'var(--text-2)', cursor: 'pointer',
              }}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </>
        )}
      </div>

      {saved.length > 0 && (
        <div style={{ marginTop: '24px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '10px' }}>
            Saved ({saved.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {saved.map((a, i) => (
              <div key={i} style={{
                padding: '10px 14px', background: 'var(--surface-2)',
                borderRadius: 'var(--radius)', fontSize: '13px', color: 'var(--text-2)',
                borderLeft: '3px solid var(--brand)', fontStyle: 'italic',
              }}>
                "{a}"
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
