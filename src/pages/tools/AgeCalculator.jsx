import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

function calcAge(dob) {
  const birth = new Date(dob)
  const now = new Date()

  let years = now.getFullYear() - birth.getFullYear()
  let months = now.getMonth() - birth.getMonth()
  let days = now.getDate() - birth.getDate()

  if (days < 0) {
    months--
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate()
  }
  if (months < 0) {
    years--
    months += 12
  }

  const totalDays = Math.floor((now - birth) / (1000 * 60 * 60 * 24))
  const totalWeeks = Math.floor(totalDays / 7)
  const totalMonths = years * 12 + months
  const nextBirthday = new Date(now.getFullYear(), birth.getMonth(), birth.getDate())
  if (nextBirthday <= now) nextBirthday.setFullYear(nextBirthday.getFullYear() + 1)
  const daysToNext = Math.ceil((nextBirthday - now) / (1000 * 60 * 60 * 24))

  return { years, months, days, totalDays, totalWeeks, totalMonths, daysToNext }
}

export default function AgeCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('age-calculator')
  const [dob, setDob] = useState('')
  const [result, setResult] = useState(null)

  const calculate = async () => {
    if (!dob) return
    setResult(calcAge(dob))
    await recordUsage()
  }

  return (
    <ToolWrapper slug="age-calculator">
      <div style={{ maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Input
          label="Date of birth"
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          max={new Date().toISOString().split('T')[0]}
        />
        <Button variant="primary" size="md" onClick={calculate} disabled={!dob}>
          Calculate age
        </Button>
      </div>

      {result && (
        <div style={{ marginTop: '24px' }}>
          {/* Main result */}
          <div style={{
            background: 'var(--brand-dim)', border: '1px solid rgba(46,126,239,0.3)',
            borderRadius: 'var(--radius-lg)', padding: '24px',
            marginBottom: '16px', textAlign: 'center',
          }}>
            <div style={{ fontSize: 'clamp(36px, 8vw, 56px)', fontWeight: 700,
              fontFamily: 'var(--font-display)', color: 'var(--brand)', lineHeight: 1.1 }}>
              {result.years}
            </div>
            <div style={{ fontSize: '14px', color: 'var(--text-2)', marginTop: '4px' }}>
              years old
            </div>
            <div style={{ fontSize: '16px', color: 'var(--text)', marginTop: '12px', fontWeight: 500 }}>
              {result.years} years, {result.months} months, {result.days} days
            </div>
          </div>

          {/* Details grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gap: '10px',
          }}>
            {[
              { label: 'Total days', value: result.totalDays.toLocaleString() },
              { label: 'Total weeks', value: result.totalWeeks.toLocaleString() },
              { label: 'Total months', value: result.totalMonths.toLocaleString() },
              { label: 'Days to birthday', value: result.daysToNext },
            ].map((s) => (
              <div key={s.label} style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '14px',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text)',
                  fontFamily: 'var(--font-display)' }}>{s.value}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '4px' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
