import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

export default function DateDifferenceCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('date-difference-calculator')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const calc = useMemo(() => {
    if (!startDate || !endDate) return null
    const start = new Date(startDate)
    const end = new Date(endDate)
    if (isNaN(start) || isNaN(end)) return null

    const [earlier, later, isNeg] = start <= end ? [start, end, false] : [end, start, true]
    const msPerDay = 86400000
    const totalDays = Math.round((later - earlier) / msPerDay)

    // Count working days
    let workingDays = 0
    const cursor = new Date(earlier)
    while (cursor <= later) {
      const day = cursor.getDay()
      if (day !== 0 && day !== 6) workingDays++
      cursor.setDate(cursor.getDate() + 1)
    }

    // Years, months, days breakdown
    let years = later.getFullYear() - earlier.getFullYear()
    let months = later.getMonth() - earlier.getMonth()
    let days = later.getDate() - earlier.getDate()
    if (days < 0) { months--; days += new Date(later.getFullYear(), later.getMonth(), 0).getDate() }
    if (months < 0) { years--; months += 12 }

    return {
      totalDays: isNeg ? -totalDays : totalDays,
      weeks: (totalDays / 7).toFixed(1),
      months: (totalDays / 30.44).toFixed(1),
      years: (totalDays / 365.25).toFixed(2),
      workingDays: isNeg ? -workingDays : workingDays,
      breakdown: `${years}y ${months}m ${days}d`,
      isNeg,
    }
  }, [startDate, endDate])

  const handleChange = () => recordUsage()

  const today = new Date().toISOString().split('T')[0]

  return (
    <ToolWrapper slug="date-difference-calculator">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '520px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <Input
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); handleChange() }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <Input
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => { setEndDate(e.target.value); handleChange() }}
            />
          </div>
        </div>

        {/* Quick preset buttons */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { label: 'Today → +30 days', fn: () => {
              setStartDate(today)
              const d = new Date(); d.setDate(d.getDate() + 30)
              setEndDate(d.toISOString().split('T')[0])
            }},
            { label: 'Today → +1 year', fn: () => {
              setStartDate(today)
              const d = new Date(); d.setFullYear(d.getFullYear() + 1)
              setEndDate(d.toISOString().split('T')[0])
            }},
          ].map((p) => (
            <button key={p.label} onClick={() => { p.fn(); recordUsage() }} style={{
              padding: '5px 12px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'transparent',
              color: 'var(--brand)', fontSize: '12px', cursor: 'pointer',
              transition: 'all 150ms ease',
            }}>{p.label}</button>
          ))}
        </div>

        {calc && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '10px', marginTop: '4px' }}>
            {[
              { label: 'Total Days', value: Math.abs(calc.totalDays).toLocaleString(), primary: true },
              { label: 'Weeks', value: Math.abs(parseFloat(calc.weeks)).toFixed(1) },
              { label: 'Months', value: Math.abs(parseFloat(calc.months)).toFixed(1) },
              { label: 'Years', value: Math.abs(parseFloat(calc.years)).toFixed(2) },
              { label: 'Working Days', value: Math.abs(calc.workingDays).toLocaleString() },
              { label: 'Exact', value: calc.breakdown },
            ].map((s) => (
              <div key={s.label} style={{
                background: s.primary ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${s.primary ? 'rgba(46,126,239,0.3)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-lg)', padding: '14px 16px', textAlign: 'center',
              }}>
                <div style={{
                  fontSize: s.primary ? '28px' : '18px', fontWeight: 800,
                  fontFamily: 'var(--font-mono)',
                  color: s.primary ? 'var(--brand)' : 'var(--text)',
                }}>{s.value}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '4px' }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {calc?.isNeg && (
          <p style={{ fontSize: '12px', color: 'var(--text-3)' }}>
            Note: End date is before start date. Values shown as absolute difference.
          </p>
        )}
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
