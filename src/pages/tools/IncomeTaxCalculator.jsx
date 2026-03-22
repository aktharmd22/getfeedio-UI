import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(n))
}

// FY 2025-26 slabs
const OLD_SLABS = [
  { min: 0, max: 250000, rate: 0 },
  { min: 250000, max: 500000, rate: 0.05 },
  { min: 500000, max: 1000000, rate: 0.20 },
  { min: 1000000, max: Infinity, rate: 0.30 },
]
const OLD_SLABS_SENIOR = [
  { min: 0, max: 300000, rate: 0 },
  { min: 300000, max: 500000, rate: 0.05 },
  { min: 500000, max: 1000000, rate: 0.20 },
  { min: 1000000, max: Infinity, rate: 0.30 },
]
const OLD_SLABS_SUPER = [
  { min: 0, max: 500000, rate: 0 },
  { min: 500000, max: 1000000, rate: 0.20 },
  { min: 1000000, max: Infinity, rate: 0.30 },
]
const NEW_SLABS = [
  { min: 0, max: 300000, rate: 0 },
  { min: 300000, max: 600000, rate: 0.05 },
  { min: 600000, max: 900000, rate: 0.10 },
  { min: 900000, max: 1200000, rate: 0.15 },
  { min: 1200000, max: 1500000, rate: 0.20 },
  { min: 1500000, max: Infinity, rate: 0.30 },
]

function calcSlabTax(income, slabs) {
  let tax = 0
  for (const s of slabs) {
    if (income > s.min) {
      tax += (Math.min(income, s.max) - s.min) * s.rate
    }
  }
  // Rebate u/s 87A: if taxable income <= 7L, tax = 0 (new regime) / if <= 5L, tax = 0 (old)
  return tax
}

export default function IncomeTaxCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('income-tax-calculator')
  const [income, setIncome] = useState('')
  const [age, setAge] = useState('below60')
  const [deduction80c, setDeduction80c] = useState('')
  const [hra, setHra] = useState('')
  const [otherDeductions, setOtherDeductions] = useState('')

  const calc = useMemo(() => {
    const gross = parseFloat(income) || 0
    if (!gross) return null

    // Old regime
    const stdDeductionOld = Math.min(50000, gross)
    const d80c = Math.min(parseFloat(deduction80c) || 0, 150000)
    const hraAmt = parseFloat(hra) || 0
    const other = parseFloat(otherDeductions) || 0
    const totalDeductionsOld = stdDeductionOld + d80c + hraAmt + other
    const taxableOld = Math.max(0, gross - totalDeductionsOld)

    const slabsOld = age === 'above80' ? OLD_SLABS_SUPER : age === '6080' ? OLD_SLABS_SENIOR : OLD_SLABS
    let taxOld = calcSlabTax(taxableOld, slabsOld)
    // 87A rebate (old regime): if taxable <= 5L, rebate up to 12500
    if (taxableOld <= 500000) taxOld = Math.max(0, taxOld - Math.min(12500, taxOld))
    const surchargeOld = gross > 5000000 ? taxOld * (gross > 10000000 ? 0.15 : 0.10) : 0
    const cessOld = (taxOld + surchargeOld) * 0.04
    const totalOld = taxOld + surchargeOld + cessOld

    // New regime (no deductions except standard deduction of 75k from FY25-26)
    const stdDeductionNew = Math.min(75000, gross)
    const taxableNew = Math.max(0, gross - stdDeductionNew)
    let taxNew = calcSlabTax(taxableNew, NEW_SLABS)
    // 87A rebate new regime: if taxable <= 7L, tax = 0
    if (taxableNew <= 700000) taxNew = 0
    const surchargeNew = gross > 5000000 ? taxNew * (gross > 10000000 ? 0.15 : 0.10) : 0
    const cessNew = (taxNew + surchargeNew) * 0.04
    const totalNew = taxNew + surchargeNew + cessNew

    const better = totalOld <= totalNew ? 'old' : 'new'
    const saving = Math.abs(totalOld - totalNew)

    return {
      old: { taxable: taxableOld, tax: taxOld, surcharge: surchargeOld, cess: cessOld, total: totalOld, deductions: totalDeductionsOld },
      new: { taxable: taxableNew, tax: taxNew, surcharge: surchargeNew, cess: cessNew, total: totalNew, deductions: stdDeductionNew },
      better,
      saving,
    }
  }, [income, age, deduction80c, hra, otherDeductions])

  const handleChange = () => recordUsage()

  return (
    <ToolWrapper slug="income-tax-calculator">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        {/* Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input
            label="Annual Gross Income (₹)"
            type="number"
            placeholder="e.g. 800000"
            value={income}
            onChange={(e) => { setIncome(e.target.value); handleChange() }}
          />

          <div>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>
              Age Group
            </label>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[
                { value: 'below60', label: 'Below 60' },
                { value: '6080', label: '60–80' },
                { value: 'above80', label: 'Above 80' },
              ].map((a) => (
                <button key={a.value} onClick={() => setAge(a.value)} style={{
                  padding: '7px 14px', borderRadius: 'var(--radius)',
                  border: `1px solid ${age === a.value ? 'var(--brand)' : 'var(--border)'}`,
                  background: age === a.value ? 'var(--brand-dim)' : 'transparent',
                  color: age === a.value ? 'var(--brand)' : 'var(--text-2)',
                  fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}>{a.label}</button>
              ))}
            </div>
          </div>

          <div style={{ paddingTop: '4px', borderTop: '1px solid var(--border)' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '12px' }}>
              Old Regime Deductions
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Input
                label="80C (max ₹1.5L)"
                type="number"
                placeholder="e.g. 150000"
                value={deduction80c}
                onChange={(e) => { setDeduction80c(e.target.value); handleChange() }}
              />
              <Input
                label="HRA Exemption"
                type="number"
                placeholder="e.g. 120000"
                value={hra}
                onChange={(e) => { setHra(e.target.value); handleChange() }}
              />
              <Input
                label="Other Deductions (80D, NPS etc.)"
                type="number"
                placeholder="e.g. 25000"
                value={otherDeductions}
                onChange={(e) => { setOtherDeductions(e.target.value); handleChange() }}
              />
            </div>
          </div>
        </div>

        {/* Results */}
        {calc && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Winner banner */}
            <div style={{
              padding: '14px 18px', borderRadius: 'var(--radius-lg)',
              background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)',
              color: '#22c55e',
            }}>
              <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '2px' }}>
                💡 {calc.better === 'old' ? 'Old Regime' : 'New Regime'} saves you more
              </div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>
                You save ₹{fmt(calc.saving)} by choosing the {calc.better === 'old' ? 'Old' : 'New'} Regime
              </div>
            </div>

            {/* Comparison */}
            {[
              { key: 'old', label: 'Old Regime', color: '#f59e0b' },
              { key: 'new', label: 'New Regime (FY 2025-26)', color: 'var(--brand)' },
            ].map((r) => {
              const d = calc[r.key]
              const isBetter = calc.better === r.key
              return (
                <div key={r.key} style={{
                  border: `2px solid ${isBetter ? r.color : 'var(--border)'}`,
                  borderRadius: 'var(--radius-lg)', padding: '16px',
                  background: isBetter ? `${r.color}0d` : 'var(--surface-2)',
                  position: 'relative',
                }}>
                  {isBetter && (
                    <span style={{
                      position: 'absolute', top: '-10px', right: '12px',
                      background: r.color, color: '#fff',
                      fontSize: '11px', fontWeight: 700, padding: '2px 10px',
                      borderRadius: '10px',
                    }}>RECOMMENDED</span>
                  )}
                  <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: '10px' }}>{r.label}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {[
                      { label: 'Taxable Income', value: `₹${fmt(d.taxable)}` },
                      { label: 'Base Tax', value: `₹${fmt(d.tax)}` },
                      { label: 'Surcharge', value: `₹${fmt(d.surcharge)}` },
                      { label: '4% Cess', value: `₹${fmt(d.cess)}` },
                      { label: 'Total Tax', value: `₹${fmt(d.total)}`, bold: true },
                      { label: 'Effective Rate', value: `${income ? (d.total / parseFloat(income) * 100).toFixed(2) : 0}%` },
                    ].map((row) => (
                      <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                        <span style={{ color: 'var(--text-3)' }}>{row.label}</span>
                        <span style={{
                          fontFamily: 'var(--font-mono)',
                          fontWeight: row.bold ? 700 : 400,
                          color: row.bold ? r.color : 'var(--text)',
                        }}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}

            <p style={{ fontSize: '11px', color: 'var(--text-3)', lineHeight: 1.5 }}>
              * This is an estimate. Consult a CA for accurate tax planning. Based on FY 2025-26 slabs.
            </p>
          </div>
        )}
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
