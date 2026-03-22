import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import LiveBadge from '@/components/ui/LiveBadge'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

const CURRENCIES = ['USD','EUR','GBP','INR','JPY','CAD','AUD','CHF','CNY','SGD','AED','MYR','THB','ZAR','BRL','MXN','KRW','HKD','NZD','SEK']

export default function CurrencyConverter() {
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('INR')
  const [amount, setAmount] = useState('1')
  const [result, setResult] = useState(null)

  const { data, loading, error, fetch: fetchRates } = useApi({
    url: () => `https://api.exchangerate-api.com/v4/latest/${from}`,
    ttl: 3600,
  })

  useEffect(() => { fetchRates() }, [from])

  useEffect(() => {
    if (data && data.rates) {
      const rate = data.rates[to]
      if (rate) setResult((parseFloat(amount) * rate).toFixed(4))
    }
  }, [data, to, amount])

  const selStyle = {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '8px 12px',
    color: 'var(--text)', fontSize: '14px', cursor: 'pointer',
  }

  return (
    <ToolWrapper slug="currency-converter">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <LiveBadge label="Live rates" />
        <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>
          {data?.date ? `Updated ${data.date}` : 'Loading rates…'}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end', marginBottom: '24px' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Amount</div>
          <input
            type="number" value={amount} min="0"
            onChange={e => setAmount(e.target.value)}
            style={{ ...selStyle, width: '120px' }}
          />
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>From</div>
          <select value={from} onChange={e => setFrom(e.target.value)} style={selStyle}>
            {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div style={{ fontSize: '22px', color: 'var(--text-3)', paddingBottom: '2px' }}>→</div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>To</div>
          <select value={to} onChange={e => setTo(e.target.value)} style={selStyle}>
            {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {loading && <ApiLoadingState rows={2} label="Fetching live rates…" />}
      {error && <ApiErrorState type={error} onRetry={fetchRates} />}

      {result && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '24px',
        }}>
          <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '6px' }}>
            {amount} {from} =
          </div>
          <div style={{ fontSize: '36px', fontWeight: 700, color: 'var(--text)', lineHeight: 1 }}>
            {result} <span style={{ fontSize: '20px', fontWeight: 400 }}>{to}</span>
          </div>
          {data?.rates && (
            <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '10px' }}>
              1 {from} = {data.rates[to]?.toFixed(6)} {to}
            </div>
          )}
        </div>
      )}
    </ToolWrapper>
  )
}
