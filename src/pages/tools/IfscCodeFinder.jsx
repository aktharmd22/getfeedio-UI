import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { Search, Copy, CheckCircle2, AlertCircle } from 'lucide-react'

export default function IfscCodeFinder() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('ifsc-code-finder')
  const [ifsc, setIfsc] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleSearch = async () => {
    const code = ifsc.trim().toUpperCase()
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(code)) {
      setError('Enter a valid 11-character IFSC code (e.g. SBIN0001234)')
      setResult(null)
      return
    }
    const ok = await recordUsage()
    if (!ok) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await fetch(`https://ifsc.razorpay.com/${code}`)
      if (!res.ok) throw new Error('Not found')
      const data = await res.json()
      setResult(data)
    } catch {
      setError('IFSC code not found. Please check and try again.')
    } finally {
      setLoading(false)
    }
  }

  const copyAll = () => {
    if (!result) return
    const text = [
      `IFSC: ${result.IFSC}`,
      `Bank: ${result.BANK}`,
      `Branch: ${result.BRANCH}`,
      `Address: ${result.ADDRESS}`,
      `City: ${result.CITY}`,
      `State: ${result.STATE}`,
      `Contact: ${result.CONTACT || 'N/A'}`,
      `NEFT: ${result.NEFT ? 'Yes' : 'No'}`,
      `RTGS: ${result.RTGS ? 'Yes' : 'No'}`,
      `IMPS: ${result.IMPS ? 'Yes' : 'No'}`,
    ].join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const rows = result ? [
    { label: 'IFSC Code', value: result.IFSC },
    { label: 'Bank', value: result.BANK },
    { label: 'Branch', value: result.BRANCH },
    { label: 'Address', value: result.ADDRESS },
    { label: 'City', value: result.CITY },
    { label: 'District', value: result.DISTRICT },
    { label: 'State', value: result.STATE },
    { label: 'Contact', value: result.CONTACT || 'N/A' },
    { label: 'MICR Code', value: result.MICR || 'N/A' },
  ] : []

  const supports = result ? [
    { label: 'NEFT', ok: result.NEFT },
    { label: 'RTGS', ok: result.RTGS },
    { label: 'IMPS', ok: result.IMPS },
    { label: 'UPI', ok: result.UPI },
  ] : []

  return (
    <ToolWrapper slug="ifsc-code-finder">
      <div style={{ maxWidth: '520px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <Input
              label="IFSC Code"
              placeholder="e.g. SBIN0001234"
              value={ifsc}
              onChange={(e) => setIfsc(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              style={{ textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}
            />
          </div>
          <Button
            variant="primary"
            onClick={handleSearch}
            disabled={loading || !ifsc.trim()}
            style={{ padding: '10px 20px', flexShrink: 0 }}
          >
            {loading ? 'Searching…' : <><Search size={15} style={{ marginRight: 6 }} />Search</>}
          </Button>
        </div>

        {error && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '12px 16px', borderRadius: 'var(--radius)',
            background: 'var(--error-bg, rgba(239,68,68,0.08))',
            border: '1px solid rgba(239,68,68,0.25)',
            color: 'var(--error, #ef4444)', fontSize: '14px',
          }}>
            <AlertCircle size={15} /> {error}
          </div>
        )}
      </div>

      {result && (
        <div style={{ marginTop: '24px', maxWidth: '600px' }}>
          {/* Support badges */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            {supports.map((s) => (
              <span key={s.label} style={{
                display: 'inline-flex', alignItems: 'center', gap: '4px',
                padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600,
                background: s.ok ? 'rgba(34,197,94,0.1)' : 'var(--surface-2)',
                color: s.ok ? '#22c55e' : 'var(--text-3)',
                border: `1px solid ${s.ok ? 'rgba(34,197,94,0.3)' : 'var(--border)'}`,
              }}>
                {s.ok ? '✓' : '✗'} {s.label}
              </span>
            ))}
          </div>

          {/* Result rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {rows.filter(r => r.value).map((row, i) => (
              <div key={row.label} style={{
                display: 'flex', gap: '12px',
                padding: '11px 16px',
                background: i % 2 === 0 ? 'var(--surface-2)' : 'transparent',
                borderRadius: 'var(--radius)',
              }}>
                <span style={{ fontSize: '13px', color: 'var(--text-3)', minWidth: '100px', flexShrink: 0 }}>
                  {row.label}
                </span>
                <span style={{ fontSize: '14px', color: 'var(--text)', fontWeight: i === 0 ? 600 : 400, fontFamily: i === 0 ? 'var(--font-mono)' : 'inherit' }}>
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          <Button
            variant="ghost"
            onClick={copyAll}
            style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            {copied ? <><CheckCircle2 size={14} /> Copied!</> : <><Copy size={14} /> Copy all details</>}
          </Button>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
