import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { Search, AlertCircle } from 'lucide-react'

export default function PinCodeFinder() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('pin-code-finder')
  const [pin, setPin] = useState('')
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSearch = async () => {
    const code = pin.trim()
    if (!/^\d{6}$/.test(code)) {
      setError('Enter a valid 6-digit PIN code')
      setResults(null)
      return
    }
    const ok = await recordUsage()
    if (!ok) return
    setLoading(true)
    setError('')
    setResults(null)
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${code}`)
      const data = await res.json()
      if (!data[0] || data[0].Status !== 'Success') {
        setError('PIN code not found. Please check and try again.')
        return
      }
      setResults(data[0])
    } catch {
      setError('Unable to fetch data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ToolWrapper slug="pin-code-finder">
      <div style={{ maxWidth: '520px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <Input
              label="PIN Code"
              placeholder="Enter 6-digit PIN code"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' }}
            />
          </div>
          <Button
            variant="primary"
            onClick={handleSearch}
            disabled={loading || pin.length !== 6}
            style={{ padding: '10px 20px', flexShrink: 0 }}
          >
            {loading ? 'Searching…' : <><Search size={15} style={{ marginRight: 6 }} />Search</>}
          </Button>
        </div>

        {error && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '12px 16px', borderRadius: 'var(--radius)',
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
            color: '#ef4444', fontSize: '14px',
          }}>
            <AlertCircle size={15} /> {error}
          </div>
        )}
      </div>

      {results && (
        <div style={{ marginTop: '24px' }}>
          {/* Summary */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '12px', marginBottom: '24px',
          }}>
            {[
              { label: 'PIN Code', value: results.PostOffice?.[0]?.Pincode },
              { label: 'District', value: results.PostOffice?.[0]?.District },
              { label: 'State', value: results.PostOffice?.[0]?.State },
              { label: 'Offices found', value: results.PostOffice?.length },
            ].map((item) => (
              <div key={item.label} style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '14px 16px',
              }}>
                <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>{item.label}</div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text)' }}>{item.value}</div>
              </div>
            ))}
          </div>

          {/* Post offices table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr>
                  {['Post Office', 'Type', 'Taluk', 'Division', 'Region'].map((h) => (
                    <th key={h} style={{
                      textAlign: 'left', padding: '10px 14px',
                      borderBottom: '1px solid var(--border)',
                      fontSize: '12px', fontWeight: 600, color: 'var(--text-3)',
                      textTransform: 'uppercase', letterSpacing: '0.04em',
                      whiteSpace: 'nowrap',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.PostOffice.map((po, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? 'var(--surface-2)' : 'transparent' }}>
                    <td style={{ padding: '10px 14px', color: 'var(--text)', fontWeight: 500 }}>{po.Name}</td>
                    <td style={{ padding: '10px 14px', color: 'var(--text-2)' }}>{po.BranchType}</td>
                    <td style={{ padding: '10px 14px', color: 'var(--text-2)' }}>{po.Taluk || '—'}</td>
                    <td style={{ padding: '10px 14px', color: 'var(--text-2)' }}>{po.Division}</td>
                    <td style={{ padding: '10px 14px', color: 'var(--text-2)' }}>{po.Region}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
