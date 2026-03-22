import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'

// Client-side carbon estimates (no API needed — emission factor DB)
const TRANSPORT = [
  { id: 'car-petrol', label: 'Car (petrol)', factor: 0.192 },
  { id: 'car-diesel', label: 'Car (diesel)', factor: 0.171 },
  { id: 'car-ev', label: 'Car (electric)', factor: 0.053 },
  { id: 'bus', label: 'Bus', factor: 0.089 },
  { id: 'train', label: 'Train', factor: 0.037 },
  { id: 'flight-short', label: 'Short-haul flight (<3h)', factor: 0.255 },
  { id: 'flight-long', label: 'Long-haul flight (>3h)', factor: 0.195 },
  { id: 'motorcycle', label: 'Motorcycle', factor: 0.114 },
  { id: 'bicycle', label: 'Bicycle / Walking', factor: 0 },
]

const ENERGY = [
  { id: 'electricity', label: 'Electricity', unit: 'kWh', factor: 0.233 },
  { id: 'natural-gas', label: 'Natural gas', unit: 'm³', factor: 2.04 },
  { id: 'lpg', label: 'LPG', unit: 'litre', factor: 1.51 },
]

export default function CarbonEstimator() {
  const [distance, setDistance] = useState('')
  const [transport, setTransport] = useState('car-petrol')
  const [electricity, setElectricity] = useState('')
  const [gas, setGas] = useState('')

  const tf = TRANSPORT.find(t => t.id === transport)
  const distKm = parseFloat(distance) || 0
  const elecKwh = parseFloat(electricity) || 0
  const gasM3 = parseFloat(gas) || 0

  const travelCO2 = distKm * (tf?.factor || 0)
  const elecCO2 = elecKwh * ENERGY[0].factor
  const gasCO2 = gasM3 * ENERGY[1].factor
  const totalCO2 = travelCO2 + elecCO2 + gasCO2

  const fmt = (v) => v < 1 ? `${(v * 1000).toFixed(0)}g` : `${v.toFixed(2)}kg`
  const treesNeeded = (totalCO2 / 21).toFixed(1) // 1 tree absorbs ~21kg CO2/year

  return (
    <ToolWrapper slug="carbon-estimator">
      <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '20px', maxWidth: '500px' }}>
        Estimate your CO₂ footprint from travel and energy use. Calculations based on standard emission factors.
      </div>

      <div style={{ display: 'grid', gap: '24px' }}>
        {/* Travel */}
        <section>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', marginBottom: '12px' }}>
            🚗 Travel
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-end' }}>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Distance (km)</div>
              <input
                type="number"
                value={distance}
                onChange={e => setDistance(e.target.value)}
                style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '8px 12px',
                  color: 'var(--text)', fontSize: '14px', width: '120px', outline: 'none',
                }}
                placeholder="e.g. 100"
                min="0"
              />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Transport</div>
              <select
                value={transport}
                onChange={e => setTransport(e.target.value)}
                style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '8px 12px',
                  color: 'var(--text)', fontSize: '14px',
                }}
              >
                {TRANSPORT.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </div>
          </div>
          {distance && <div style={{ fontSize: '13px', color: 'var(--brand)', marginTop: '8px' }}>
            Estimated: {fmt(travelCO2)} CO₂
          </div>}
        </section>

        {/* Energy */}
        <section>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', marginBottom: '12px' }}>
            ⚡ Energy (monthly)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Electricity (kWh)</div>
              <input
                type="number" value={electricity}
                onChange={e => setElectricity(e.target.value)}
                style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '8px 12px',
                  color: 'var(--text)', fontSize: '14px', width: '120px', outline: 'none',
                }}
                placeholder="e.g. 200"
              />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Natural gas (m³)</div>
              <input
                type="number" value={gas}
                onChange={e => setGas(e.target.value)}
                style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '8px 12px',
                  color: 'var(--text)', fontSize: '14px', width: '120px', outline: 'none',
                }}
                placeholder="e.g. 30"
              />
            </div>
          </div>
        </section>

        {/* Total */}
        {totalCO2 > 0 && (
          <div style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '24px',
            borderLeft: '4px solid #22c55e',
          }}>
            <div style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '4px' }}>Total estimated CO₂ emissions</div>
            <div style={{ fontSize: '36px', fontWeight: 700, color: 'var(--text)' }}>{fmt(totalCO2)}</div>
            <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-2)' }}>
              Offsetting this would require planting approximately <strong>{treesNeeded} trees</strong> (growing for 1 year).
            </div>
            <div style={{ display: 'flex', gap: '16px', marginTop: '12px', flexWrap: 'wrap' }}>
              {travelCO2 > 0 && <Stat label="Travel" value={fmt(travelCO2)} />}
              {elecCO2 > 0 && <Stat label="Electricity" value={fmt(elecCO2)} />}
              {gasCO2 > 0 && <Stat label="Gas" value={fmt(gasCO2)} />}
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{label}</div>
      <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)' }}>{value}</div>
    </div>
  )
}
