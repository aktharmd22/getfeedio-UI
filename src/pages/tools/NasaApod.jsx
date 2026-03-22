import React, { useEffect, useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import LiveBadge from '@/components/ui/LiveBadge'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'
import { apiCache } from '@/lib/apiCache'

const DEMO_KEY = 'DEMO_KEY'

async function cachedFetch(url, ttl = 86400) {
  const cached = apiCache.get(url)
  if (cached) return cached
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  apiCache.set(url, data, ttl)
  return data
}

export default function NasaApod() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const load = async (d) => {
    setLoading(true)
    setError(null)
    try {
      const url = `https://api.nasa.gov/planetary/apod?api_key=${DEMO_KEY}&date=${d}`
      const apod = await cachedFetch(url)
      setData(apod)
    } catch (err) {
      setError(err.message?.includes('429') ? 'rate_limit' : 'network')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(date) }, [])

  const handleDate = (d) => { setDate(d); load(d) }

  return (
    <ToolWrapper slug="nasa-apod">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
        <LiveBadge label="NASA daily image" />
        <input
          type="date"
          value={date}
          min="1995-06-16"
          max={new Date().toISOString().slice(0, 10)}
          onChange={e => handleDate(e.target.value)}
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '6px 10px',
            color: 'var(--text)', fontSize: '13px',
          }}
        />
      </div>

      {loading && <ApiLoadingState rows={3} label="Loading NASA picture of the day…" />}
      {error && <ApiErrorState type={error} onRetry={() => load(date)} />}

      {data && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        }}>
          {data.media_type === 'image' ? (
            <a href={data.hdurl || data.url} target="_blank" rel="noopener noreferrer">
              <img
                src={data.url}
                alt={data.title}
                style={{ width: '100%', display: 'block', maxHeight: '600px', objectFit: 'cover' }}
              />
            </a>
          ) : data.media_type === 'video' ? (
            <div style={{ position: 'relative', paddingBottom: '56.25%', background: '#000' }}>
              <iframe
                src={data.url}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                frameBorder="0"
                allowFullScreen
                title={data.title}
              />
            </div>
          ) : null}
          <div style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: '11px', color: 'var(--brand)', letterSpacing: '0.05em', marginBottom: '4px' }}>
              {data.date}
            </div>
            <h2 style={{ margin: '0 0 10px', fontSize: '18px', color: 'var(--text)' }}>{data.title}</h2>
            {data.copyright && (
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '8px' }}>
                © {data.copyright}
              </div>
            )}
            <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.7, color: 'var(--text-2)' }}>
              {data.explanation}
            </p>
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
