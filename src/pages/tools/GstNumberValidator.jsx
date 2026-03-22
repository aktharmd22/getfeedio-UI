import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { CheckCircle2, XCircle } from 'lucide-react'

const STATE_CODES = {
  '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab',
  '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana',
  '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
  '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh',
  '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram',
  '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam',
  '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha',
  '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
  '26': 'Dadra & Nagar Haveli and Daman & Diu', '27': 'Maharashtra',
  '28': 'Andhra Pradesh', '29': 'Karnataka', '30': 'Goa',
  '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu',
  '34': 'Puducherry', '35': 'Andaman & Nicobar Islands', '36': 'Telangana',
  '37': 'Andhra Pradesh (New)', '38': 'Ladakh', '97': 'Other Territory',
  '99': 'Centre Jurisdiction',
}

const ENTITY_TYPES = {
  P: 'Individual / Proprietor',
  C: 'Private/Public Limited Company',
  H: 'Hindu Undivided Family (HUF)',
  F: 'Partnership Firm',
  A: 'Association of Persons (AOP)',
  T: 'Trust / Local Authority',
  B: 'Body of Individuals (BOI)',
  L: 'Local Authority',
  J: 'Artificial Juridical Person',
  G: 'Government',
}

// GSTIN checksum calculation
function validateChecksum(gstin) {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  let sum = 0
  for (let i = 0; i < 14; i++) {
    const idx = chars.indexOf(gstin[i])
    if (idx === -1) return false
    const prod = idx * (i % 2 === 0 ? 1 : 2)
    sum += Math.floor(prod / 36) + (prod % 36)
  }
  const check = (36 - (sum % 36)) % 36
  return chars[check] === gstin[14]
}

export default function GstNumberValidator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('gst-number-validator')
  const [gstin, setGstin] = useState('')

  const handleChange = async (val) => {
    setGstin(val.toUpperCase())
    if (val.length === 15) await recordUsage()
  }

  const isFormatValid = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstin)
  const isChecksumValid = isFormatValid && validateChecksum(gstin)
  const isValid = isFormatValid && isChecksumValid

  const stateCode = gstin.length >= 2 ? gstin.slice(0, 2) : ''
  const stateName = STATE_CODES[stateCode] || 'Unknown'
  const pan = gstin.length >= 12 ? gstin.slice(2, 12) : ''
  const entityChar = gstin.length >= 6 ? gstin[5] : ''
  const entityType = ENTITY_TYPES[entityChar] || 'Unknown'
  const entityNumber = gstin.length >= 13 ? gstin[12] : ''
  const registrationSerial = gstin.length >= 10 ? gstin.slice(6, 10) : ''

  const showResult = gstin.length === 15

  return (
    <ToolWrapper slug="gst-number-validator">
      <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <Input
            label="GSTIN Number"
            placeholder="e.g. 27AAPFU0939F1ZV"
            value={gstin}
            onChange={(e) => handleChange(e.target.value)}
            style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', textTransform: 'uppercase' }}
          />
          {gstin.length > 0 && gstin.length < 15 && (
            <p style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '6px' }}>
              {15 - gstin.length} more characters needed
            </p>
          )}
        </div>

        {/* Progress bar */}
        {gstin.length > 0 && (
          <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{
              width: `${(gstin.length / 15) * 100}%`,
              height: '100%',
              background: isValid ? '#22c55e' : gstin.length === 15 ? '#ef4444' : 'var(--brand)',
              transition: 'width 150ms ease, background 150ms ease',
            }} />
          </div>
        )}
      </div>

      {showResult && (
        <div style={{ marginTop: '24px', maxWidth: '520px' }}>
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
                {isValid ? 'Valid GSTIN' : 'Invalid GSTIN'}
              </div>
              <div style={{ fontSize: '12px', opacity: 0.85, marginTop: '2px' }}>
                {!isFormatValid
                  ? 'Format does not match GSTIN pattern'
                  : !isChecksumValid
                  ? 'Checksum digit is incorrect'
                  : 'Format and checksum are valid'}
              </div>
            </div>
          </div>

          {/* Breakdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {[
              { label: 'State Code', value: stateCode, detail: stateName },
              { label: 'PAN Number', value: pan },
              { label: 'Entity Type', value: entityChar, detail: entityType },
              { label: 'Serial Number', value: registrationSerial },
              { label: 'Entity Number', value: entityNumber || '—' },
              { label: 'Default Z', value: gstin[13] || '—' },
              { label: 'Check Digit', value: gstin[14] || '—', detail: isChecksumValid ? 'Valid' : 'Invalid' },
            ].map((row, i) => (
              <div key={row.label} style={{
                display: 'flex', gap: '12px', padding: '10px 14px',
                background: i % 2 === 0 ? 'var(--surface-2)' : 'transparent',
                borderRadius: 'var(--radius)',
              }}>
                <span style={{ fontSize: '13px', color: 'var(--text-3)', minWidth: '110px', flexShrink: 0 }}>
                  {row.label}
                </span>
                <span style={{ fontSize: '14px', color: 'var(--text)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                  {row.value}
                </span>
                {row.detail && (
                  <span style={{ fontSize: '13px', color: 'var(--text-2)', marginLeft: '4px' }}>
                    — {row.detail}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Visual GSTIN breakdown */}
          <div style={{ marginTop: '16px', padding: '14px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '15px', letterSpacing: '0.08em' }}>
            {[
              { chars: gstin.slice(0, 2), color: '#f59e0b', title: 'State' },
              { chars: gstin.slice(2, 12), color: 'var(--brand)', title: 'PAN' },
              { chars: gstin[12] || '', color: '#22c55e', title: 'Entity' },
              { chars: gstin[13] || '', color: 'var(--text-3)', title: 'Z' },
              { chars: gstin[14] || '', color: '#a855f7', title: 'Check' },
            ].map((seg) => (
              <span key={seg.title} title={seg.title} style={{ color: seg.color }}>{seg.chars}</span>
            ))}
          </div>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
