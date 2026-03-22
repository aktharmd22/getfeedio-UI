import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

const TYPE_COLORS = {
  fire:'#f97316',water:'#3b82f6',grass:'#22c55e',electric:'#eab308',
  psychic:'#ec4899',ice:'#67e8f9',dragon:'#7c3aed',dark:'#374151',
  fairy:'#f9a8d4',normal:'#9ca3af',fighting:'#ef4444',flying:'#93c5fd',
  poison:'#a855f7',ground:'#d97706',rock:'#78716c',bug:'#84cc16',
  ghost:'#6366f1',steel:'#64748b',
}

export default function PokemonLookup() {
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState('')

  const { data, loading, error, fetch: lookup } = useApi({
    url: () => `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(searched.toLowerCase())}`,
    ttl: 86400,
  })

  useEffect(() => { if (searched) lookup() }, [searched])

  const go = () => {
    if (!query.trim()) return
    setSearched(query.trim())
  }

  const p = data

  return (
    <ToolWrapper slug="pokemon-lookup">
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none',
          }}
          placeholder="Pokémon name or number (e.g. pikachu, 25)"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && go()}
        />
        <button
          onClick={go}
          disabled={!query.trim()}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '10px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Find
        </button>
      </div>

      {loading && <ApiLoadingState rows={4} label="Looking up Pokémon…" />}
      {error === 'not_found' && <ApiErrorState type="not_found" />}
      {error && error !== 'not_found' && <ApiErrorState type={error} onRetry={go} />}

      {p && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '24px',
        }}>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div style={{ textAlign: 'center' }}>
              <img
                src={p.sprites?.other?.['official-artwork']?.front_default || p.sprites?.front_default}
                alt={p.name}
                style={{ width: '140px', height: '140px', objectFit: 'contain' }}
              />
              <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '-4px' }}>
                #{String(p.id).padStart(3, '0')}
              </div>
            </div>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <h2 style={{ margin: '0 0 8px', fontSize: '24px', color: 'var(--text)', textTransform: 'capitalize' }}>
                {p.name}
              </h2>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
                {p.types?.map(t => (
                  <span key={t.type.name} style={{
                    background: (TYPE_COLORS[t.type.name] || '#9ca3af') + '33',
                    border: `1px solid ${TYPE_COLORS[t.type.name] || '#9ca3af'}`,
                    color: TYPE_COLORS[t.type.name] || '#9ca3af',
                    borderRadius: '20px', padding: '3px 10px',
                    fontSize: '12px', fontWeight: 600, textTransform: 'capitalize',
                  }}>
                    {t.type.name}
                  </span>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
                {[
                  { label: 'Height', value: `${p.height / 10}m` },
                  { label: 'Weight', value: `${p.weight / 10}kg` },
                  { label: 'Base Exp', value: p.base_experience },
                  { label: 'Abilities', value: p.abilities?.slice(0, 2).map(a => a.ability.name).join(', ') },
                ].map(f => (
                  <div key={f.label} style={{
                    background: 'var(--surface)', borderRadius: 'var(--radius)', padding: '8px 12px',
                  }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{f.label}</div>
                    <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)', textTransform: 'capitalize' }}>
                      {f.value}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '8px' }}>Base Stats</div>
              {p.stats?.map(s => (
                <div key={s.stat.name} style={{ marginBottom: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '2px' }}>
                    <span style={{ color: 'var(--text-3)', textTransform: 'capitalize' }}>{s.stat.name.replace('special-', 'Sp. ')}</span>
                    <span style={{ color: 'var(--text)', fontWeight: 500 }}>{s.base_stat}</span>
                  </div>
                  <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px' }}>
                    <div style={{
                      height: '100%', borderRadius: '3px', width: `${Math.min(100, (s.base_stat / 200) * 100)}%`,
                      background: s.base_stat >= 100 ? '#22c55e' : s.base_stat >= 60 ? '#eab308' : '#ef4444',
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
