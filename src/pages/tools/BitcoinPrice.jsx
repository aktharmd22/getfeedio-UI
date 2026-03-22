import React, { useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import LiveBadge from '@/components/ui/LiveBadge'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

const CURRENCIES = ['usd', 'eur', 'gbp', 'inr', 'jpy', 'aud', 'cad', 'chf', 'cny', 'sgd']

export default function BitcoinPrice() {
  const { data, loading, error, fetch: refresh } = useApi({
    url: `https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=${CURRENCIES.join(',')}&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true`,
    ttl: 60,
    transform: raw => raw.bitcoin,
  })

  useEffect(() => { refresh() }, [])

  const SYMBOLS = { usd:'$', eur:'€', gbp:'£', inr:'₹', jpy:'¥', aud:'A$', cad:'C$', chf:'Fr', cny:'¥', sgd:'S$' }

  return (
    <ToolWrapper slug="bitcoin-price">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '28px' }}>₿</span>
          <div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)' }}>Bitcoin</div>
            <LiveBadge label="Live prices" />
          </div>
        </div>
        <button
          onClick={refresh}
          style={{
            background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
            padding: '5px 12px', fontSize: '12px', color: 'var(--text-2)', cursor: 'pointer',
          }}
        >
          Refresh
        </button>
      </div>

      {loading && <ApiLoadingState rows={4} label="Fetching Bitcoin price…" />}
      {error && <ApiErrorState type={error} onRetry={refresh} />}

      {data && !loading && (
        <>
          <div style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '16px',
          }}>
            <div style={{ fontSize: '40px', fontWeight: 700, color: 'var(--text)' }}>
              ${data.usd?.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </div>
            <div style={{
              fontSize: '16px', marginTop: '4px', fontWeight: 500,
              color: data.usd_24h_change > 0 ? '#22c55e' : '#ef4444',
            }}>
              {data.usd_24h_change > 0 ? '▲' : '▼'} {Math.abs(data.usd_24h_change)?.toFixed(2)}% (24h)
            </div>
            <div style={{ display: 'flex', gap: '24px', marginTop: '16px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-3)', textTransform: 'uppercase' }}>Market Cap</div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>
                  ${(data.usd_market_cap / 1e9)?.toFixed(1)}B
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-3)', textTransform: 'uppercase' }}>24h Volume</div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>
                  ${(data.usd_24h_vol / 1e9)?.toFixed(1)}B
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '8px' }}>
            {CURRENCIES.filter(c => c !== 'usd').map(c => (
              <div key={c} style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '10px 12px',
              }}>
                <div style={{ fontSize: '11px', color: 'var(--text-3)', textTransform: 'uppercase' }}>{c}</div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>
                  {SYMBOLS[c]}{data[c]?.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '12px' }}>
            Powered by CoinGecko · Cached 60s
          </div>
        </>
      )}
    </ToolWrapper>
  )
}
