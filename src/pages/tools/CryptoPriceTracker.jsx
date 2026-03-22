import React, { useEffect, useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import LiveBadge from '@/components/ui/LiveBadge'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

const COINS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' },
  { id: 'ripple', symbol: 'XRP', name: 'XRP' },
  { id: 'cardano', symbol: 'ADA', name: 'Cardano' },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin' },
  { id: 'polkadot', symbol: 'DOT', name: 'Polkadot' },
  { id: 'tron', symbol: 'TRX', name: 'TRON' },
  { id: 'litecoin', symbol: 'LTC', name: 'Litecoin' },
]
const IDS = COINS.map(c => c.id).join(',')
const URL = `https://api.coingecko.com/api/v3/simple/price?ids=${IDS}&vs_currencies=usd,inr&include_24hr_change=true`

export default function CryptoPriceTracker() {
  const { data, loading, error, fetch: refresh } = useApi({ url: URL, ttl: 60 })

  useEffect(() => { refresh() }, [])

  const fmt = (n) => n == null ? '—' : n >= 1 ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : n.toFixed(6)
  const pct = (n) => n == null ? '' : `${n > 0 ? '+' : ''}${n.toFixed(2)}%`

  return (
    <ToolWrapper slug="crypto-price-tracker">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <LiveBadge label="Live prices" />
        <button
          onClick={refresh}
          style={{
            background: 'none', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '5px 12px',
            fontSize: '12px', color: 'var(--text-2)', cursor: 'pointer',
          }}
        >
          Refresh
        </button>
      </div>

      {loading && <ApiLoadingState rows={5} label="Fetching prices…" />}
      {error && <ApiErrorState type={error} onRetry={refresh} />}

      {data && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto',
            gap: '8px', padding: '8px 12px',
            fontSize: '11px', color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>
            <span>Coin</span><span style={{ textAlign: 'right' }}>USD</span>
            <span style={{ textAlign: 'right' }}>INR</span><span style={{ textAlign: 'right' }}>24h</span>
          </div>
          {COINS.map(coin => {
            const d = data[coin.id]
            const change = d?.usd_24h_change
            return (
              <div key={coin.id} style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto',
                gap: '8px', padding: '12px',
                background: 'var(--surface-2)', borderRadius: 'var(--radius)',
                fontSize: '14px', alignItems: 'center',
              }}>
                <span style={{ fontWeight: 600, color: 'var(--text)' }}>
                  {coin.symbol} <span style={{ fontSize: '11px', color: 'var(--text-3)', fontWeight: 400 }}>{coin.name}</span>
                </span>
                <span style={{ textAlign: 'right', color: 'var(--text)' }}>
                  ${fmt(d?.usd)}
                </span>
                <span style={{ textAlign: 'right', color: 'var(--text)' }}>
                  ₹{fmt(d?.inr)}
                </span>
                <span style={{
                  textAlign: 'right', fontSize: '12px', fontWeight: 500,
                  color: change > 0 ? '#22c55e' : change < 0 ? '#ef4444' : 'var(--text-3)',
                }}>
                  {pct(change)}
                </span>
              </div>
            )
          })}
        </div>
      )}
      <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '12px' }}>
        Powered by CoinGecko · Data cached 60s
      </div>
    </ToolWrapper>
  )
}
