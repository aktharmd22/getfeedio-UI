import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function FoodProductInfo() {
  const [barcode, setBarcode] = useState('')
  const [searched, setSearched] = useState('')

  const { data, loading, error, fetch: lookup } = useApi({
    url: () => `https://world.openfoodfacts.org/api/v0/product/${encodeURIComponent(searched)}.json`,
    ttl: 86400,
    transform: raw => raw.status === 1 ? raw.product : null,
  })

  useEffect(() => { if (searched) lookup() }, [searched])

  const go = () => {
    if (!barcode.trim()) return
    setSearched(barcode.trim())
  }

  const p = data

  function nutri(val, unit = '') {
    return val != null ? `${typeof val === 'number' ? val.toFixed(1) : val}${unit}` : '—'
  }

  return (
    <ToolWrapper slug="food-product-info">
      <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '12px' }}>
        Enter a food product barcode (EAN-13 or similar) to get nutritional data from Open Food Facts.
      </div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            color: 'var(--text)', fontSize: '14px', flex: 1, outline: 'none', fontFamily: 'monospace',
          }}
          placeholder="e.g. 5449000000996 (Coca-Cola)"
          value={barcode}
          onChange={e => setBarcode(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && go()}
        />
        <button
          onClick={go}
          disabled={!barcode.trim()}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '10px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Lookup
        </button>
      </div>

      {loading && <ApiLoadingState rows={4} label="Looking up product…" />}
      {error && <ApiErrorState type={error} onRetry={go} />}
      {data === null && !loading && searched && (
        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-3)', background: 'var(--surface-2)', borderRadius: 'var(--radius)' }}>
          Product not found in Open Food Facts database.
        </div>
      )}

      {p && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        }}>
          <div style={{ display: 'flex', gap: '16px', padding: '20px', borderBottom: '1px solid var(--border)', alignItems: 'flex-start' }}>
            {p.image_small_url && (
              <img src={p.image_small_url} alt={p.product_name}
                style={{ width: '80px', height: '80px', objectFit: 'contain', borderRadius: 'var(--radius)', background: '#fff', flexShrink: 0 }} />
            )}
            <div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)' }}>{p.product_name || 'Unknown Product'}</div>
              {p.brands && <div style={{ fontSize: '13px', color: 'var(--text-3)', marginTop: '2px' }}>{p.brands}</div>}
              {p.categories && <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '4px' }}>{p.categories?.split(',')[0]?.trim()}</div>}
              {p.nutriscore_grade && (
                <div style={{
                  display: 'inline-block', marginTop: '8px', padding: '3px 10px', borderRadius: '4px',
                  background: { a:'#22c55e',b:'#84cc16',c:'#eab308',d:'#f97316',e:'#ef4444' }[p.nutriscore_grade] || '#9ca3af',
                  color: '#fff', fontSize: '13px', fontWeight: 700,
                }}>
                  Nutri-Score {p.nutriscore_grade?.toUpperCase()}
                </div>
              )}
            </div>
          </div>
          <div style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '10px' }}>
              Nutrition per 100g
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '8px' }}>
              {[
                { label: 'Energy', value: nutri(p.nutriments?.energy_100g, ' kcal') },
                { label: 'Fat', value: nutri(p.nutriments?.fat_100g, 'g') },
                { label: 'Saturated fat', value: nutri(p.nutriments?.['saturated-fat_100g'], 'g') },
                { label: 'Carbs', value: nutri(p.nutriments?.carbohydrates_100g, 'g') },
                { label: 'Sugar', value: nutri(p.nutriments?.sugars_100g, 'g') },
                { label: 'Fiber', value: nutri(p.nutriments?.fiber_100g, 'g') },
                { label: 'Protein', value: nutri(p.nutriments?.proteins_100g, 'g') },
                { label: 'Salt', value: nutri(p.nutriments?.salt_100g, 'g') },
              ].map(n => (
                <div key={n.label} style={{
                  background: 'var(--surface)', borderRadius: 'var(--radius)', padding: '8px 12px',
                  border: '1px solid var(--border)',
                }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{n.label}</div>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)' }}>{n.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
