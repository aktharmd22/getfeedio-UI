import React, { useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import LiveBadge from '@/components/ui/LiveBadge'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

export default function IpAddressLookup() {
  const { data, loading, error, fetch: lookup } = useApi({
    url: 'https://ipapi.co/json/',
    ttl: 3600,
  })

  useEffect(() => { lookup() }, [])

  const fields = data ? [
    { label: 'IP Address', value: data.ip },
    { label: 'City', value: data.city },
    { label: 'Region', value: data.region },
    { label: 'Country', value: `${data.country_name} (${data.country_code})` },
    { label: 'Postal Code', value: data.postal },
    { label: 'Latitude', value: data.latitude },
    { label: 'Longitude', value: data.longitude },
    { label: 'Timezone', value: data.timezone },
    { label: 'UTC Offset', value: data.utc_offset },
    { label: 'ISP / Org', value: data.org },
    { label: 'ASN', value: data.asn },
    { label: 'Currency', value: `${data.currency_name} (${data.currency})` },
    { label: 'Languages', value: data.languages },
  ] : []

  return (
    <ToolWrapper slug="ip-address-lookup">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <LiveBadge label="Your IP" />
        <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>Detects your current IP automatically</span>
      </div>

      {loading && <ApiLoadingState rows={6} label="Looking up your IP…" />}
      {error && <ApiErrorState type={error} onRetry={lookup} />}

      {data && !loading && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        }}>
          <div style={{
            padding: '16px 20px', borderBottom: '1px solid var(--border)',
            fontSize: '24px', fontWeight: 700, color: 'var(--brand)', fontFamily: 'monospace',
          }}>
            {data.ip}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
            {fields.map(f => f.value && (
              <div key={f.label} style={{
                padding: '12px 20px', borderBottom: '1px solid var(--border)',
                borderRight: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '2px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{f.label}</div>
                <div style={{ fontSize: '14px', color: 'var(--text)', fontWeight: 500 }}>{String(f.value)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
