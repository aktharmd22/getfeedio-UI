import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

const CATEGORIES = {
  length: {
    label: 'Length',
    units: [
      { id: 'km', label: 'Kilometre', toBase: 1000, fromBase: (v) => v / 1000 },
      { id: 'm', label: 'Metre (base)', toBase: 1, fromBase: (v) => v },
      { id: 'cm', label: 'Centimetre', toBase: 0.01, fromBase: (v) => v * 100 },
      { id: 'mm', label: 'Millimetre', toBase: 0.001, fromBase: (v) => v * 1000 },
      { id: 'mi', label: 'Mile', toBase: 1609.344, fromBase: (v) => v / 1609.344 },
      { id: 'yd', label: 'Yard', toBase: 0.9144, fromBase: (v) => v / 0.9144 },
      { id: 'ft', label: 'Foot', toBase: 0.3048, fromBase: (v) => v / 0.3048 },
      { id: 'in', label: 'Inch', toBase: 0.0254, fromBase: (v) => v / 0.0254 },
    ],
  },
  weight: {
    label: 'Weight',
    units: [
      { id: 'kg', label: 'Kilogram (base)', toBase: 1, fromBase: (v) => v },
      { id: 'g', label: 'Gram', toBase: 0.001, fromBase: (v) => v * 1000 },
      { id: 'mg', label: 'Milligram', toBase: 0.000001, fromBase: (v) => v * 1000000 },
      { id: 'lb', label: 'Pound', toBase: 0.453592, fromBase: (v) => v / 0.453592 },
      { id: 'oz', label: 'Ounce', toBase: 0.0283495, fromBase: (v) => v / 0.0283495 },
      { id: 't', label: 'Metric Ton', toBase: 1000, fromBase: (v) => v / 1000 },
    ],
  },
  temperature: {
    label: 'Temperature',
    units: [
      { id: 'c', label: '°Celsius' },
      { id: 'f', label: '°Fahrenheit' },
      { id: 'k', label: 'Kelvin' },
    ],
    convert: (value, from, to) => {
      let celsius
      if (from === 'c') celsius = value
      else if (from === 'f') celsius = (value - 32) * 5 / 9
      else celsius = value - 273.15

      if (to === 'c') return celsius
      if (to === 'f') return celsius * 9 / 5 + 32
      return celsius + 273.15
    },
  },
  volume: {
    label: 'Volume',
    units: [
      { id: 'l', label: 'Litre (base)', toBase: 1, fromBase: (v) => v },
      { id: 'ml', label: 'Millilitre', toBase: 0.001, fromBase: (v) => v * 1000 },
      { id: 'gal', label: 'Gallon (US)', toBase: 3.78541, fromBase: (v) => v / 3.78541 },
      { id: 'qt', label: 'Quart (US)', toBase: 0.946353, fromBase: (v) => v / 0.946353 },
      { id: 'pt', label: 'Pint (US)', toBase: 0.473176, fromBase: (v) => v / 0.473176 },
      { id: 'cup', label: 'Cup (US)', toBase: 0.236588, fromBase: (v) => v / 0.236588 },
      { id: 'oz_fl', label: 'Fl. oz (US)', toBase: 0.0295735, fromBase: (v) => v / 0.0295735 },
    ],
  },
}

export default function UnitConverter() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('unit-converter')
  const [cat, setCat] = useState('length')
  const [value, setValue] = useState('')
  const [fromUnit, setFromUnit] = useState('m')
  const [toUnit, setToUnit] = useState('ft')

  const category = CATEGORIES[cat]

  // Reset units when category changes
  const handleCatChange = (c) => {
    setCat(c)
    setValue('')
    const units = CATEGORIES[c].units
    setFromUnit(units[0].id)
    setToUnit(units[1].id)
  }

  const result = useMemo(() => {
    const v = parseFloat(value)
    if (isNaN(v)) return null
    if (cat === 'temperature') {
      return category.convert(v, fromUnit, toUnit)
    }
    const from = category.units.find((u) => u.id === fromUnit)
    const to = category.units.find((u) => u.id === toUnit)
    if (!from || !to) return null
    const base = v * from.toBase
    return to.fromBase(base)
  }, [value, cat, fromUnit, toUnit, category])

  const handleChange = () => recordUsage()

  const formatResult = (n) => {
    if (n === null || isNaN(n)) return '—'
    if (Math.abs(n) < 0.0001 || Math.abs(n) >= 1e9) return n.toExponential(6)
    return parseFloat(n.toPrecision(10)).toString()
  }

  return (
    <ToolWrapper slug="unit-converter">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '560px' }}>
        {/* Category selector */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {Object.entries(CATEGORIES).map(([key, c]) => (
            <button key={key} onClick={() => handleCatChange(key)} style={{
              padding: '7px 16px', borderRadius: 'var(--radius)',
              border: `1px solid ${cat === key ? 'var(--brand)' : 'var(--border)'}`,
              background: cat === key ? 'var(--brand-dim)' : 'transparent',
              color: cat === key ? 'var(--brand)' : 'var(--text-2)',
              fontSize: '13px', fontWeight: 500, cursor: 'pointer', transition: 'all 150ms ease',
            }}>{c.label}</button>
          ))}
        </div>

        {/* From / To */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '180px' }}>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>
              From
            </label>
            <select
              value={fromUnit}
              onChange={(e) => { setFromUnit(e.target.value); handleChange() }}
              style={{
                width: '100%', padding: '10px 12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '14px', outline: 'none', cursor: 'pointer',
              }}
            >
              {category.units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
            </select>
          </div>

          <div style={{ flex: 1, minWidth: '180px' }}>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>
              To
            </label>
            <select
              value={toUnit}
              onChange={(e) => { setToUnit(e.target.value); handleChange() }}
              style={{
                width: '100%', padding: '10px 12px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '14px', outline: 'none', cursor: 'pointer',
              }}
            >
              {category.units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
            </select>
          </div>
        </div>

        <Input
          label="Value"
          type="number"
          placeholder="Enter value to convert…"
          value={value}
          onChange={(e) => { setValue(e.target.value); handleChange() }}
        />

        {value && result !== null && (
          <div style={{
            padding: '20px 24px', borderRadius: 'var(--radius-lg)',
            background: 'var(--brand-dim)', border: '1px solid rgba(46,126,239,0.25)',
          }}>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '6px' }}>Result</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '32px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--brand)' }}>
                {formatResult(result)}
              </span>
              <span style={{ fontSize: '16px', color: 'var(--text-2)' }}>
                {category.units.find((u) => u.id === toUnit)?.label}
              </span>
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', marginTop: '6px' }}>
              {value} {category.units.find((u) => u.id === fromUnit)?.label} = {formatResult(result)} {category.units.find((u) => u.id === toUnit)?.label}
            </div>
          </div>
        )}
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
