import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function CocktailFinder() {
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState('')
  const [selected, setSelected] = useState(null)

  const { data, loading, error, fetch: search } = useApi({
    url: () => `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searched)}`,
    ttl: 86400,
    transform: raw => raw.drinks || [],
  })

  useEffect(() => { if (searched) { setSelected(null); search() } }, [searched])

  const go = () => {
    if (!query.trim()) return
    setSearched(query.trim())
  }

  return (
    <ToolWrapper slug="cocktail-finder">
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none',
          }}
          placeholder="Search cocktails (e.g. margarita, mojito)"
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
          Search
        </button>
      </div>

      {loading && <ApiLoadingState rows={3} label="Searching cocktails…" />}
      {error && <ApiErrorState type={error} onRetry={go} />}

      {selected ? (
        <CocktailDetail drink={selected} onBack={() => setSelected(null)} />
      ) : (
        data && !loading && (
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '10px' }}>
              {data.length} cocktails found
            </div>
            {data.length === 0 && (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-3)', background: 'var(--surface-2)', borderRadius: 'var(--radius)' }}>
                No cocktails found.
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '10px' }}>
              {data.slice(0, 12).map(drink => (
                <button
                  key={drink.idDrink}
                  onClick={() => setSelected(drink)}
                  style={{
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', cursor: 'pointer', padding: 0,
                    overflow: 'hidden', textAlign: 'left',
                  }}
                >
                  <img src={drink.strDrinkThumb} alt={drink.strDrink}
                    style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }} />
                  <div style={{ padding: '8px 10px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text)' }}>{drink.strDrink}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>
                      {drink.strCategory} · {drink.strAlcoholic}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )
      )}
    </ToolWrapper>
  )
}

function CocktailDetail({ drink, onBack }) {
  const ingredients = []
  for (let i = 1; i <= 15; i++) {
    const ing = drink[`strIngredient${i}`]
    const mea = drink[`strMeasure${i}`]
    if (ing?.trim()) ingredients.push(`${mea?.trim() || ''} ${ing}`.trim())
  }

  return (
    <div>
      <button
        onClick={onBack}
        style={{
          background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
          padding: '6px 12px', fontSize: '13px', color: 'var(--text-2)', cursor: 'pointer', marginBottom: '16px',
        }}
      >
        ← Back
      </button>
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <img src={drink.strDrinkThumb} alt={drink.strDrink}
          style={{ width: '180px', height: '180px', objectFit: 'cover', borderRadius: 'var(--radius)' }} />
        <div style={{ flex: 1, minWidth: '200px' }}>
          <h2 style={{ margin: '0 0 4px', color: 'var(--text)' }}>{drink.strDrink}</h2>
          <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '12px' }}>
            {drink.strCategory} · {drink.strAlcoholic} · Glass: {drink.strGlass}
          </div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '6px' }}>Ingredients</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {ingredients.map((ing, i) => (
              <span key={i} style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: '20px', padding: '3px 10px', fontSize: '12px', color: 'var(--text)',
              }}>{ing}</span>
            ))}
          </div>
        </div>
      </div>
      {drink.strInstructions && (
        <div style={{ marginTop: '16px' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', marginBottom: '8px' }}>Instructions</div>
          <div style={{
            fontSize: '14px', lineHeight: 1.7, color: 'var(--text-2)',
            background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: '14px',
          }}>
            {drink.strInstructions}
          </div>
        </div>
      )}
    </div>
  )
}
