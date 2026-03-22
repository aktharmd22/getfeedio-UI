import { useState, useCallback, useRef } from 'react'
import { apiCache } from '@/lib/apiCache'

export function useApi({ url, ttl = 60, transform, via = 'direct' } = {}) {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)
  const abortRef = useRef(null)

  const fetch_ = useCallback(async (params = {}) => {
    const endpoint = typeof url === 'function' ? url(params) : url
    const finalUrl = via === 'proxy'
      ? `/api/proxy?url=${encodeURIComponent(endpoint)}`
      : endpoint

    const cached = apiCache.get(finalUrl)
    if (cached) { setData(cached); setError(null); return cached }

    if (abortRef.current) abortRef.current.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)
    try {
      const res = await fetch(finalUrl, { signal: abortRef.current.signal })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const raw = await res.json()
      const result = transform ? transform(raw) : raw
      if (ttl > 0) apiCache.set(finalUrl, result, ttl)
      setData(result)
      return result
    } catch (err) {
      if (err.name === 'AbortError') return
      const msg = err.message || ''
      setError(
        msg.includes('429') ? 'rate_limit'
        : msg.includes('404') ? 'not_found'
        : 'network'
      )
      return null
    } finally {
      setLoading(false)
    }
  }, [url, ttl, transform, via])

  return { data, loading, error, fetch: fetch_ }
}
