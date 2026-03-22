import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { CheckCircle2, XCircle } from 'lucide-react'

const HOLDER_TYPES = {
  A: 'Association of Persons (AOP)',
  B: 'Body of Individuals (BOI)',
  C: 'Company',
  F: 'Firm / Partnership',
  G: 'Government',
  H: 'Hindu Undivided Family (HUF)',
  J: 'Artificial Juridical Person',
  L: 'Local Authority',
  N: 'Non-Government Organization (NGO)',
  P: 'Individual (Person)',
  T: 'Trust',
}

export default function PanValidator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('pan-validator')
  const [pan, setPan] = useState('')

  const handleChange = async (val) => {
    setPan(val.toUpperCase())
    if (val.length === 10) await recordUsage()
  }

  const isValid = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan)
  const showResult = pan.length === 10

  const holderTypeChar = pan.length >= 4 ? pan[3] : ''
  const holderType = HOLDER_TYPES[holderTypeChar] || 'Unknown'
  const firstThree = pan.slice(0, 3)
  const surnameInitial = pan.length >= 5 ? pan[4] : ''
  const serialNum = pan.slice(5, 9)
  const checkChar = pan.length === 10 ? pan[9] : ''

  return (
    <ToolWrapper slug="pan-validator">
      <div style={{ maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <Input
            label="PAN Number"
            placeholder="e.g. ABCDE1234F"
            value={pan}
            onChange={(e) => handleChange(e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 10))}
            style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.12em', textTransform: 'uppercase' }}
          />
          {pan.length > 0 && pan.length < 10 && (
            <p style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '6px' }}>
              {10 - pan.length} more characters needed
            </p>
          )}
        </div>

        {/* Progress */}
        {pan.length > 0 && (
          <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{
              width: `${(pan.length / 10) * 100}%`,
              height: '100%',
              background: pan.length === 10 ? (isValid ? '#22c55e' : '#ef4444') : 'var(--brand)',
              transition: 'width 150ms ease, background 150ms ease',
            }} />
          </div>
        )}
      </div>

      {showResult && (
        <div style={{ marginTop: '24px', maxWidth: '480px' }}>
          {/* Status banner */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '14px 18px', borderRadius: 'var(--radius-lg)', marginBottom: '20px',
            background: isValid ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
            border: `1px solid ${isValid ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.25)'}`,
            color: isValid ? '#22c55e' : '#ef4444',
          }}>
            {isValid ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
            <div>
              <div style={{ fontWeight: 600, fontSize: '15px' }}>
                {isValid ? 'Valid PAN format' : 'Invalid PAN format'}
              </div>
              <div style={{ fontSize: '12px', opacity: 0.85, marginTop: '2px' }}>
                {isValid
                  ? 'Format matches the Income Tax Department pattern'
                  : 'PAN must be: AAAAA1111A (5 letters, 4 digits, 1 letter)'}
              </div>
            </div>
          </div>

          {isValid && (
            <>
              {/* Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '16px' }}>
                {[
                  { label: 'Holder Type', value: holderTypeChar, detail: holderType, highlight: true },
                  { label: 'Issuing Region', value: firstThree, detail: 'First 3 alphabetic characters' },
                  { label: 'Surname Initial', value: surnameInitial, detail: 'First letter of surname / entity name' },
                  { label: 'Serial Number', value: serialNum, detail: 'Unique running number' },
                  { label: 'Check Character', value: checkChar },
                ].map((row, i) => (
                  <div key={row.label} style={{
                    display: 'flex', gap: '12px', padding: '10px 14px',
                    background: i % 2 === 0 ? 'var(--surface-2)' : 'transparent',
                    borderRadius: 'var(--radius)',
                  }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-3)', minWidth: '120px', flexShrink: 0 }}>
                      {row.label}
                    </span>
                    <span style={{
                      fontSize: '14px', fontFamily: 'var(--font-mono)', fontWeight: 600,
                      color: row.highlight ? 'var(--brand)' : 'var(--text)',
                    }}>
                      {row.value}
                    </span>
                    {row.detail && (
                      <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>— {row.detail}</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Visual breakdown */}
              <div style={{
                padding: '14px 16px', background: 'var(--surface-2)',
                borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)',
                fontSize: '18px', letterSpacing: '0.12em', display: 'flex', gap: '2px',
              }}>
                <span title="Region" style={{ color: '#f59e0b' }}>{firstThree}</span>
                <span title="Holder type" style={{ color: 'var(--brand)' }}>{holderTypeChar}</span>
                <span title="Surname initial" style={{ color: '#22c55e' }}>{surnameInitial}</span>
                <span title="Serial number" style={{ color: '#a855f7' }}>{serialNum}</span>
                <span title="Check digit" style={{ color: '#ec4899' }}>{checkChar}</span>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px', flexWrap: 'wrap' }}>
                {[
                  { label: 'Region', color: '#f59e0b' },
                  { label: 'Holder type', color: 'var(--brand)' },
                  { label: 'Surname', color: '#22c55e' },
                  { label: 'Serial', color: '#a855f7' },
                  { label: 'Check', color: '#ec4899' },
                ].map((leg) => (
                  <span key={leg.label} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-3)' }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: leg.color, display: 'inline-block' }} />
                    {leg.label}
                  </span>
                ))}
              </div>
            </>
          )}

          <p style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '16px', lineHeight: 1.5 }}>
            🔒 Your PAN is never sent to any server. Validation runs entirely in your browser.
          </p>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
