import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

const COUNTRY_NAMES = {
  US:'United States',IN:'India',BR:'Brazil',GB:'United Kingdom',DE:'Germany',
  FR:'France',IT:'Italy',ES:'Spain',PL:'Poland',RU:'Russia',CN:'China',
  JP:'Japan',KR:'South Korea',MX:'Mexico',CA:'Canada',AU:'Australia',
  NL:'Netherlands',SE:'Sweden',NO:'Norway',DK:'Denmark',FI:'Finland',
  PT:'Portugal',GR:'Greece',TR:'Turkey',SA:'Saudi Arabia',EG:'Egypt',
  NG:'Nigeria',ZA:'South Africa',AR:'Argentina',CO:'Colombia',
}

function flag(code) {
  return code.toUpperCase().split('').map(c => String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65)).join('')
}

export default function NameNationalityGuesser() {
  const [name, setName] = useState('')
  const [searched, setSearched] = useState('')

  const { data, loading, error, fetch: guess } = useApi({
    url: () => `https://api.nationalize.io/?name=${encodeURIComponent(searched)}`,
    ttl: 3600,
  })

  useEffect(() => { if (searched) guess() }, [searched])

  const go = () => {
    if (!name.trim()) return
    setSearched(name.trim())
  }

  return (
    <ToolWrapper slug="name-nationality-guesser">
      <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '16px', maxWidth: '480px' }}>
        Predicts the most likely nationality of a person based on their first name.
      </div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none', maxWidth: '280px',
          }}
          placeholder="Enter a first name (e.g. Priya, Lars)"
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

      {loading && <ApiLoadingState rows={3} label="Predicting nationality…" />}
      {error && <ApiErrorState type={error} onRetry={go} />}

      {data && !loading && (
        <div>
          <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '10px' }}>
            Results for <strong>"{data.name}"</strong> — {data.count?.toLocaleString()} records analyzed
          </div>
          {data.country?.length === 0 && (
            <div style={{ padding: '16px', color: 'var(--text-3)', background: 'var(--surface-2)', borderRadius: 'var(--radius)' }}>
              No nationality data for this name.
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {data.country?.slice(0, 5).map((c, i) => {
              const pct = Math.round(c.probability * 100)
              const name = COUNTRY_NAMES[c.country_id] || c.country_id
              return (
                <div key={i} style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '12px 16px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '15px' }}>
                      {flag(c.country_id)} <strong>{name}</strong>
                    </span>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--brand)' }}>{pct}%</span>
                  </div>
                  <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px' }}>
                    <div style={{
                      height: '100%', borderRadius: '3px', background: 'var(--brand)',
                      width: `${pct}%`, transition: 'width 0.5s ease',
                    }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
