import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function MealRecipeFinder() {
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState('')
  const [selected, setSelected] = useState(null)

  const { data, loading, error, fetch: search } = useApi({
    url: () => `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searched)}`,
    ttl: 86400,
    transform: raw => raw.meals || [],
  })

  useEffect(() => { if (searched) { setSelected(null); search() } }, [searched])

  const go = () => {
    if (!query.trim()) return
    setSearched(query.trim())
  }

  return (
    <ToolWrapper slug="meal-recipe-finder">
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none',
          }}
          placeholder="Search for a meal (e.g. pasta, chicken curry)"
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

      {loading && <ApiLoadingState rows={3} label="Searching recipes…" />}
      {error && <ApiErrorState type={error} onRetry={go} />}

      {selected ? (
        <MealDetail meal={selected} onBack={() => setSelected(null)} />
      ) : (
        data && !loading && (
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '10px' }}>
              {data.length} results found
            </div>
            {data.length === 0 && (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-3)', background: 'var(--surface-2)', borderRadius: 'var(--radius)' }}>
                No recipes found. Try another search term.
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px' }}>
              {data.slice(0, 12).map(meal => (
                <button
                  key={meal.idMeal}
                  onClick={() => setSelected(meal)}
                  style={{
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', cursor: 'pointer', padding: 0,
                    overflow: 'hidden', textAlign: 'left',
                  }}
                >
                  <img src={meal.strMealThumb} alt={meal.strMeal}
                    style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }} />
                  <div style={{ padding: '8px 10px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text)' }}>{meal.strMeal}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{meal.strCategory} · {meal.strArea}</div>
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

function MealDetail({ meal, onBack }) {
  const ingredients = []
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`]
    const mea = meal[`strMeasure${i}`]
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
        <img src={meal.strMealThumb} alt={meal.strMeal}
          style={{ width: '200px', height: '200px', objectFit: 'cover', borderRadius: 'var(--radius)' }} />
        <div style={{ flex: 1, minWidth: '200px' }}>
          <h2 style={{ margin: '0 0 4px', color: 'var(--text)' }}>{meal.strMeal}</h2>
          <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '12px' }}>
            {meal.strCategory} · {meal.strArea}
          </div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '6px' }}>
            Ingredients ({ingredients.length})
          </div>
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
      {meal.strInstructions && (
        <div style={{ marginTop: '20px' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', marginBottom: '10px' }}>Instructions</div>
          <div style={{
            fontSize: '14px', lineHeight: 1.7, color: 'var(--text-2)',
            background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: '16px',
            maxHeight: '300px', overflowY: 'auto',
          }}>
            {meal.strInstructions}
          </div>
        </div>
      )}
      {meal.strYoutube && (
        <a href={meal.strYoutube} target="_blank" rel="noopener noreferrer"
          style={{ display: 'inline-block', marginTop: '12px', fontSize: '13px', color: 'var(--brand)' }}>
          Watch on YouTube →
        </a>
      )}
    </div>
  )
}
