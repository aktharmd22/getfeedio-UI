import React, { useEffect, useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

const CATEGORIES = ['Any', 'Programming', 'Miscellaneous', 'Dark', 'Pun', 'Spooky', 'Christmas']

export default function JokeGenerator() {
  const [category, setCategory] = useState('Any')
  const [showPunchline, setShowPunchline] = useState(false)

  const { data, loading, error, fetch: refresh } = useApi({
    url: () => `https://v2.jokeapi.dev/joke/${category}?blacklistFlags=nsfw,racist,sexist&type=twopart`,
    ttl: 0,
  })

  useEffect(() => {
    refresh()
    setShowPunchline(false)
  }, [category])

  const newJoke = () => {
    setShowPunchline(false)
    refresh()
  }

  return (
    <ToolWrapper slug="joke-generator">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
        {CATEGORIES.map(c => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            style={{
              padding: '5px 12px', fontSize: '12px', border: '1px solid var(--border)',
              borderRadius: '20px', cursor: 'pointer',
              background: category === c ? 'var(--brand)' : 'var(--surface-2)',
              color: category === c ? '#fff' : 'var(--text-2)',
            }}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && <ApiLoadingState rows={2} label="Fetching joke…" />}
      {error && <ApiErrorState type={error} onRetry={newJoke} />}

      {data && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '28px',
          minHeight: '120px',
        }}>
          <div style={{ fontSize: '16px', color: 'var(--text)', lineHeight: 1.6, marginBottom: '16px' }}>
            😄 {data.setup}
          </div>
          {!showPunchline ? (
            <button
              onClick={() => setShowPunchline(true)}
              style={{
                background: 'none', border: '1px dashed var(--border)',
                borderRadius: 'var(--radius)', padding: '8px 16px',
                fontSize: '13px', color: 'var(--text-3)', cursor: 'pointer',
              }}
            >
              Click to reveal punchline…
            </button>
          ) : (
            <div style={{
              fontSize: '16px', color: 'var(--brand)', fontWeight: 600,
              borderTop: '1px solid var(--border)', paddingTop: '16px',
            }}>
              🥁 {data.delivery}
            </div>
          )}
        </div>
      )}

      <button
        onClick={newJoke}
        disabled={loading}
        style={{
          marginTop: '16px', background: 'var(--brand)', color: '#fff', border: 'none',
          borderRadius: 'var(--radius)', padding: '8px 20px',
          fontSize: '14px', fontWeight: 500, cursor: 'pointer',
        }}
      >
        Next Joke
      </button>
    </ToolWrapper>
  )
}
