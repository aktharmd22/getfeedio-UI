import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

const CATEGORIES = [
  { label: 'Severely underweight', range: [0, 16], color: '#3b82f6' },
  { label: 'Underweight', range: [16, 18.5], color: '#60a5fa' },
  { label: 'Normal weight', range: [18.5, 25], color: '#22c55e' },
  { label: 'Overweight', range: [25, 30], color: '#f59e0b' },
  { label: 'Obese class I', range: [30, 35], color: '#f97316' },
  { label: 'Obese class II', range: [35, 40], color: '#ef4444' },
  { label: 'Obese class III', range: [40, Infinity], color: '#dc2626' },
]

function getCategory(bmi) {
  return CATEGORIES.find((c) => bmi >= c.range[0] && bmi < c.range[1]) || CATEGORIES[CATEGORIES.length - 1]
}

export default function BmiCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('bmi-calculator')
  const [unit, setUnit] = useState('metric')
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [heightFt, setHeightFt] = useState('')
  const [heightIn, setHeightIn] = useState('')

  const bmi = useMemo(() => {
    let wKg, hM
    if (unit === 'metric') {
      wKg = parseFloat(weight)
      hM = parseFloat(height) / 100
    } else {
      wKg = parseFloat(weight) * 0.453592
      const totalIn = (parseFloat(heightFt) || 0) * 12 + (parseFloat(heightIn) || 0)
      hM = totalIn * 0.0254
    }
    if (!wKg || !hM) return null
    return wKg / (hM * hM)
  }, [unit, weight, height, heightFt, heightIn])

  const handleChange = () => recordUsage()
  const category = bmi ? getCategory(bmi) : null

  // Healthy weight range for current height
  const healthyRange = useMemo(() => {
    if (!bmi) return null
    let hM
    if (unit === 'metric') hM = parseFloat(height) / 100
    else {
      const totalIn = (parseFloat(heightFt) || 0) * 12 + (parseFloat(heightIn) || 0)
      hM = totalIn * 0.0254
    }
    if (!hM) return null
    const minKg = 18.5 * hM * hM
    const maxKg = 24.9 * hM * hM
    if (unit === 'metric') return `${minKg.toFixed(1)} – ${maxKg.toFixed(1)} kg`
    return `${(minKg / 0.453592).toFixed(1)} – ${(maxKg / 0.453592).toFixed(1)} lbs`
  }, [bmi, unit, height, heightFt, heightIn])

  // Gauge position (BMI 0–40 scale)
  const gaugePos = bmi ? Math.min(Math.max((bmi / 40) * 100, 0), 100) : 0

  return (
    <ToolWrapper slug="bmi-calculator">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Unit toggle */}
          <div style={{ display: 'flex', gap: '8px' }}>
            {[{ value: 'metric', label: 'Metric (kg / cm)' }, { value: 'imperial', label: 'Imperial (lbs / ft)' }].map((u) => (
              <button key={u.value} onClick={() => setUnit(u.value)} style={{
                padding: '7px 14px', borderRadius: 'var(--radius)',
                border: `1px solid ${unit === u.value ? 'var(--brand)' : 'var(--border)'}`,
                background: unit === u.value ? 'var(--brand-dim)' : 'transparent',
                color: unit === u.value ? 'var(--brand)' : 'var(--text-2)',
                fontSize: '13px', fontWeight: 500, cursor: 'pointer', transition: 'all 150ms ease',
              }}>{u.label}</button>
            ))}
          </div>

          <Input
            label={unit === 'metric' ? 'Weight (kg)' : 'Weight (lbs)'}
            type="number"
            placeholder={unit === 'metric' ? 'e.g. 70' : 'e.g. 154'}
            value={weight}
            onChange={(e) => { setWeight(e.target.value); handleChange() }}
          />

          {unit === 'metric' ? (
            <Input
              label="Height (cm)"
              type="number"
              placeholder="e.g. 175"
              value={height}
              onChange={(e) => { setHeight(e.target.value); handleChange() }}
            />
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <Input label="Height (ft)" type="number" placeholder="5" value={heightFt} onChange={(e) => { setHeightFt(e.target.value); handleChange() }} />
              <Input label="Inches" type="number" placeholder="9" value={heightIn} onChange={(e) => { setHeightIn(e.target.value); handleChange() }} />
            </div>
          )}
        </div>

        {bmi && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* BMI value */}
            <div style={{
              padding: '20px', borderRadius: 'var(--radius-lg)',
              background: `${category.color}14`,
              border: `2px solid ${category.color}40`,
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '4px' }}>Your BMI</div>
              <div style={{ fontSize: '48px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: category.color }}>
                {bmi.toFixed(1)}
              </div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: category.color, marginTop: '4px' }}>
                {category.label}
              </div>
              {healthyRange && (
                <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '8px' }}>
                  Healthy weight for your height: {healthyRange}
                </div>
              )}
            </div>

            {/* Gauge */}
            <div>
              <div style={{ height: '10px', borderRadius: '5px', overflow: 'hidden', marginBottom: '6px',
                background: 'linear-gradient(to right, #3b82f6, #22c55e 35%, #f59e0b 60%, #ef4444)',
              }}>
                <div style={{ position: 'relative', height: '100%' }}>
                  <div style={{
                    position: 'absolute', top: '-3px', width: '16px', height: '16px',
                    borderRadius: '50%', background: 'white', border: `3px solid ${category.color}`,
                    left: `calc(${gaugePos}% - 8px)`, boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                    transition: 'left 400ms ease',
                  }} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-3)' }}>
                <span>Underweight</span>
                <span>Normal</span>
                <span>Overweight</span>
                <span>Obese</span>
              </div>
            </div>

            {/* Scale reference */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {CATEGORIES.slice(1, -1).map((c) => (
                <div key={c.label} style={{
                  display: 'flex', justifyContent: 'space-between', fontSize: '12px',
                  padding: '5px 10px', borderRadius: 'var(--radius)',
                  background: category.label === c.label ? `${c.color}14` : 'transparent',
                  border: `1px solid ${category.label === c.label ? c.color + '40' : 'transparent'}`,
                }}>
                  <span style={{ color: c.color, fontWeight: category.label === c.label ? 700 : 400 }}>{c.label}</span>
                  <span style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                    {c.range[0]} – {c.range[1] === Infinity ? '40+' : c.range[1]}
                  </span>
                </div>
              ))}
            </div>

            <p style={{ fontSize: '11px', color: 'var(--text-3)', lineHeight: 1.5 }}>
              * BMI is a screening tool, not a diagnostic. Consult a healthcare professional for personalised advice.
            </p>
          </div>
        )}
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
