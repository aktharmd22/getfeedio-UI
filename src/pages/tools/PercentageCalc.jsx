import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

function CalcCard({ title, children }) {
  return (
    <div style={{
      background: 'var(--surface-2)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '20px',
    }}>
      <h3 style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-2)',
        marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {title}
      </h3>
      {children}
    </div>
  )
}

function Result({ label, value }) {
  if (value === null || value === undefined || isNaN(value)) return null
  return (
    <div style={{
      marginTop: '12px', padding: '12px 14px',
      background: 'var(--brand-dim)', borderRadius: 'var(--radius)',
    }}>
      <span style={{ fontSize: '13px', color: 'var(--text-2)' }}>{label}: </span>
      <span style={{ fontWeight: 700, color: 'var(--brand)', fontSize: '18px' }}>{value}</span>
    </div>
  )
}

export default function PercentageCalc() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('percentage-calculator')

  const [a1, setA1] = useState('12'); const [b1, setB1] = useState('100')
  const [a2, setA2] = useState('100'); const [b2, setB2] = useState('1000')
  const [a3, setA3] = useState('1'); const [b3, setB3] = useState('2')

  const r1 = a1 && b1 ? ((+a1 / 100) * +b1).toFixed(2) : null
  const r2 = a2 && b2 ? ((+a2 / +b2) * 100).toFixed(2) + '%' : null
  const r3 = a3 && b3 ? (((+b3 - +a3) / +a3) * 100).toFixed(2) + '%' : null

  const log = () => recordUsage()

  return (
    <ToolWrapper slug="percentage-calculator">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>

        <CalcCard title="What is X% of Y?">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <Input value={a1} onChange={(e) => { setA1(e.target.value); log() }}
              placeholder="X (%)" style={{ width: '90px' }} />
            <span style={{ color: 'var(--text-3)' }}>% of</span>
            <Input value={b1} onChange={(e) => { setB1(e.target.value); log() }}
              placeholder="Y" style={{ width: '90px' }} />
          </div>
          <Result label="Result" value={r1} />
        </CalcCard>

        <CalcCard title="X is what % of Y?">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <Input value={a2} onChange={(e) => { setA2(e.target.value); log() }}
              placeholder="X" style={{ width: '90px' }} />
            <span style={{ color: 'var(--text-3)' }}>out of</span>
            <Input value={b2} onChange={(e) => { setB2(e.target.value); log() }}
              placeholder="Y" style={{ width: '90px' }} />
          </div>
          <Result label="Result" value={r2} />
        </CalcCard>

        <CalcCard title="Percentage change from X to Y">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <Input value={a3} onChange={(e) => { setA3(e.target.value); log() }}
              placeholder="From" style={{ width: '90px' }} />
            <span style={{ color: 'var(--text-3)' }}>→</span>
            <Input value={b3} onChange={(e) => { setB3(e.target.value); log() }}
              placeholder="To" style={{ width: '90px' }} />
          </div>
          <Result label="Change" value={r3} />
        </CalcCard>

      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
