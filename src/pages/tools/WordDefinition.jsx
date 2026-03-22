import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function WordDefinition() {
  const [word, setWord] = useState('')
  const [searched, setSearched] = useState('')

  const { data, loading, error, fetch: lookup } = useApi({
    url: () => `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(searched)}`,
    ttl: 3600,
    transform: raw => raw[0],
  })

  useEffect(() => { if (searched) lookup() }, [searched])

  const search = () => {
    if (!word.trim()) return
    setSearched(word.trim().toLowerCase())
  }

  return (
    <ToolWrapper slug="word-definition">
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none',
          }}
          placeholder="Enter a word (e.g. serendipity)"
          value={word}
          onChange={e => setWord(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && search()}
        />
        <button
          onClick={search}
          disabled={!word.trim()}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '10px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Define
        </button>
      </div>

      {loading && <ApiLoadingState rows={4} label="Looking up definition…" />}
      {error === 'not_found' && (
        <ApiErrorState type="not_found" />
      )}
      {error && error !== 'not_found' && <ApiErrorState type={error} onRetry={search} />}

      {data && !loading && (
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, fontSize: '28px', color: 'var(--text)' }}>{data.word}</h2>
            {data.phonetics?.[0]?.text && (
              <span style={{ fontSize: '16px', color: 'var(--text-3)' }}>{data.phonetics[0].text}</span>
            )}
          </div>
          {data.meanings?.map((m, mi) => (
            <div key={mi} style={{ marginBottom: '20px' }}>
              <div style={{
                display: 'inline-block', background: 'var(--brand)', color: '#fff',
                borderRadius: '20px', padding: '2px 10px', fontSize: '12px',
                fontWeight: 500, marginBottom: '10px', fontStyle: 'italic',
              }}>
                {m.partOfSpeech}
              </div>
              {m.definitions?.slice(0, 3).map((d, di) => (
                <div key={di} style={{
                  padding: '10px 14px', background: 'var(--surface-2)',
                  borderRadius: 'var(--radius)', marginBottom: '6px',
                  borderLeft: '3px solid var(--brand)',
                }}>
                  <div style={{ fontSize: '14px', color: 'var(--text)' }}>{d.definition}</div>
                  {d.example && (
                    <div style={{ fontSize: '13px', color: 'var(--text-3)', marginTop: '4px', fontStyle: 'italic' }}>
                      "{d.example}"
                    </div>
                  )}
                </div>
              ))}
              {m.synonyms?.length > 0 && (
                <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '4px' }}>
                  Synonyms: {m.synonyms.slice(0, 6).join(', ')}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </ToolWrapper>
  )
}
