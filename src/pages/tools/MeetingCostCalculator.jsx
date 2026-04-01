import React, { useState, useEffect, useRef, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useToolUsage } from '@/hooks/useToolUsage'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { Plus, Trash2, Play, Square, RotateCcw, Copy, Check } from 'lucide-react'

const CURRENCIES = [
  { symbol: '₹', label: 'INR', coffeeCost: 150, foodDayCost: 300, freelanceHourCost: 1500 },
  { symbol: '$', label: 'USD', coffeeCost: 5, foodDayCost: 20, freelanceHourCost: 50 },
]

let uid = 0
function makeAttendee() {
  return { id: ++uid, name: '', salary: '' }
}

export default function MeetingCostCalculator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('meeting-cost-calculator')

  const [hours, setHours] = useState(1)
  const [minutes, setMinutes] = useState(0)
  const [attendees, setAttendees] = useState([makeAttendee()])
  const [currencyIdx, setCurrencyIdx] = useState(0)
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0) // seconds elapsed since start
  const [copied, setCopied] = useState(false)

  const intervalRef = useRef(null)
  const startTimeRef = useRef(null)
  const currency = CURRENCIES[currencyIdx]

  const totalDurationSec = hours * 3600 + minutes * 60

  // Cost per second based on annual salaries
  const totalAnnualSalary = attendees.reduce((sum, a) => sum + (parseFloat(a.salary) || 0), 0)
  // Working seconds per year: 8h/day × 260 days
  const workingSecondsPerYear = 8 * 3600 * 260
  const costPerSec = totalAnnualSalary / workingSecondsPerYear

  // If running: use elapsed; else: use configured duration
  const usedSec = running || elapsed > 0 ? elapsed : totalDurationSec
  const totalCost = usedSec * costPerSec

  const costPerMinute = costPerSec * 60

  const mostExpensive = attendees
    .filter(a => parseFloat(a.salary) > 0)
    .sort((a, b) => parseFloat(b.salary) - parseFloat(a.salary))[0]

  // Comparisons
  const coffees = totalCost > 0 ? Math.round(totalCost / currency.coffeeCost) : 0
  const foodDays = totalCost > 0 ? (totalCost / currency.foodDayCost).toFixed(1) : '0'
  const freelanceHours = totalCost > 0 ? (totalCost / currency.freelanceHourCost).toFixed(1) : '0'

  const startTimer = () => {
    recordUsage()
    setElapsed(0)
    startTimeRef.current = Date.now()
    setRunning(true)
  }

  const stopTimer = () => {
    setRunning(false)
    clearInterval(intervalRef.current)
  }

  const resetTimer = () => {
    stopTimer()
    setElapsed(0)
  }

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000))
      }, 200)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running])

  const addAttendee = () => setAttendees(prev => [...prev, makeAttendee()])
  const removeAttendee = (id) => setAttendees(prev => prev.filter(a => a.id !== id))
  const updateAttendee = (id, field, val) =>
    setAttendees(prev => prev.map(a => a.id === id ? { ...a, [field]: val } : a))

  const formatCost = (val) => {
    if (val >= 1_00_000 && currencyIdx === 0) return `${currency.symbol}${(val / 1_00_000).toFixed(2)}L`
    if (val >= 1000) return `${currency.symbol}${val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
    return `${currency.symbol}${val.toFixed(2)}`
  }

  const formatElapsed = (sec) => {
    const h = Math.floor(sec / 3600)
    const m = Math.floor((sec % 3600) / 60)
    const s = sec % 60
    return h > 0 ? `${h}h ${m}m ${s}s` : m > 0 ? `${m}m ${s}s` : `${s}s`
  }

  const shareSummary = () => {
    const text =
      `Meeting Cost Summary\n` +
      `Duration: ${running ? formatElapsed(elapsed) : `${hours}h ${minutes}m`}\n` +
      `Attendees: ${attendees.length}\n` +
      `Total cost: ${formatCost(totalCost)}\n` +
      `Cost/minute: ${formatCost(costPerMinute)}\n` +
      `≈ ${coffees} coffees, ${foodDays} days of food, ${freelanceHours} freelance hours`
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const inputStyle = {
    padding: '9px 12px', borderRadius: 'var(--radius)',
    border: '1px solid var(--border)', background: 'var(--surface-2)',
    color: 'var(--text)', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box',
  }

  const labelStyle = {
    fontSize: '13px', fontWeight: 500, color: 'var(--text-2)',
    display: 'block', marginBottom: '6px',
  }

  return (
    <ToolWrapper slug="meeting-cost-calculator">
      {/* ── Top controls row ── */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', maxWidth: '720px', alignItems: 'flex-end' }}>
        {/* Duration */}
        <div style={{ flex: '1 1 200px' }}>
          <label style={labelStyle}>Duration</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ flex: 1 }}>
              <input
                type="number" min={0} max={23} value={hours}
                onChange={e => { setHours(Math.max(0, parseInt(e.target.value) || 0)); recordUsage() }}
                style={{ ...inputStyle, textAlign: 'center' }}
              />
              <span style={{ fontSize: '11px', color: 'var(--text-3)', display: 'block', textAlign: 'center', marginTop: '3px' }}>hours</span>
            </div>
            <div style={{ flex: 1 }}>
              <input
                type="number" min={0} max={59} value={minutes}
                onChange={e => { setMinutes(Math.max(0, parseInt(e.target.value) || 0)); recordUsage() }}
                style={{ ...inputStyle, textAlign: 'center' }}
              />
              <span style={{ fontSize: '11px', color: 'var(--text-3)', display: 'block', textAlign: 'center', marginTop: '3px' }}>minutes</span>
            </div>
          </div>
        </div>

        {/* Duration slider */}
        <div style={{ flex: '2 1 260px' }}>
          <label style={labelStyle}>Quick set ({hours}h {minutes}m)</label>
          <input
            type="range" min={5} max={480} step={5}
            value={hours * 60 + minutes}
            onChange={e => {
              const total = parseInt(e.target.value)
              setHours(Math.floor(total / 60))
              setMinutes(total % 60)
            }}
            style={{ width: '100%', accentColor: 'var(--brand)' }}
          />
        </div>

        {/* Currency */}
        <div style={{ flex: '0 0 auto' }}>
          <label style={labelStyle}>Currency</label>
          <div style={{ display: 'flex', gap: '6px' }}>
            {CURRENCIES.map((c, i) => (
              <button key={c.label} onClick={() => setCurrencyIdx(i)} style={{
                padding: '8px 14px', borderRadius: 'var(--radius)',
                border: `1px solid ${currencyIdx === i ? 'var(--brand)' : 'var(--border)'}`,
                background: currencyIdx === i ? 'var(--brand-dim)' : 'var(--surface-2)',
                color: currencyIdx === i ? 'var(--brand)' : 'var(--text-2)',
                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              }}>
                {c.symbol} {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Attendees ── */}
      <div style={{ marginTop: '24px', maxWidth: '720px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <label style={{ ...labelStyle, margin: 0 }}>Attendees</label>
          <button onClick={addAttendee} style={{
            display: 'flex', alignItems: 'center', gap: '5px',
            padding: '6px 12px', borderRadius: 'var(--radius)',
            border: '1px solid var(--brand)', background: 'var(--brand-dim)',
            color: 'var(--brand)', fontSize: '13px', fontWeight: 500, cursor: 'pointer',
          }}>
            <Plus size={14} /> Add attendee
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {attendees.map((a, idx) => (
            <div key={a.id} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="text"
                placeholder={`Attendee ${idx + 1} (optional)`}
                value={a.name}
                onChange={e => updateAttendee(a.id, 'name', e.target.value)}
                style={{ ...inputStyle, flex: 2 }}
              />
              <div style={{ position: 'relative', flex: 1.5 }}>
                <span style={{
                  position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--text-3)', fontSize: '14px', pointerEvents: 'none',
                }}>
                  {currency.symbol}
                </span>
                <input
                  type="number" min={0}
                  placeholder="Annual salary"
                  value={a.salary}
                  onChange={e => updateAttendee(a.id, 'salary', e.target.value)}
                  style={{ ...inputStyle, paddingLeft: '24px' }}
                />
              </div>
              <button onClick={() => removeAttendee(a.id)} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: '36px', height: '36px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'transparent',
                color: 'var(--text-3)', cursor: 'pointer', flexShrink: 0,
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#dc2626'; e.currentTarget.style.color = '#dc2626' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)' }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Live cost counter ── */}
      <div style={{ marginTop: '28px', maxWidth: '720px' }}>
        <div style={{
          padding: '28px 32px',
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', textAlign: 'center',
        }}>
          <div style={{
            fontSize: '52px', fontWeight: 800, fontFamily: 'var(--font-mono)',
            color: running ? '#dc2626' : 'var(--brand)',
            transition: 'color 300ms ease',
            lineHeight: 1,
          }}>
            {formatCost(totalCost)}
          </div>
          {running && (
            <div style={{ fontSize: '14px', color: 'var(--text-3)', marginTop: '8px' }}>
              {formatElapsed(elapsed)} elapsed
            </div>
          )}
          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {!running ? (
              <button onClick={startTimer} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '10px 24px', borderRadius: 'var(--radius)',
                border: 'none', background: 'var(--brand)', color: '#fff',
                fontSize: '14px', fontWeight: 600, cursor: 'pointer',
              }}>
                <Play size={15} /> Start timer
              </button>
            ) : (
              <button onClick={stopTimer} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '10px 24px', borderRadius: 'var(--radius)',
                border: 'none', background: '#dc2626', color: '#fff',
                fontSize: '14px', fontWeight: 600, cursor: 'pointer',
              }}>
                <Square size={15} /> Stop
              </button>
            )}
            <button onClick={resetTimer} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '10px 20px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'transparent',
              color: 'var(--text-2)', fontSize: '14px', cursor: 'pointer',
            }}>
              <RotateCcw size={14} /> Reset
            </button>
            <button onClick={shareSummary} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '10px 20px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'transparent',
              color: 'var(--text-2)', fontSize: '14px', cursor: 'pointer',
            }}>
              {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Share cost</>}
            </button>
          </div>
        </div>
      </div>

      {/* ── Results breakdown ── */}
      {totalAnnualSalary > 0 && (
        <div style={{ marginTop: '20px', maxWidth: '720px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {[
            { label: 'Cost per minute', value: formatCost(costPerMinute) },
            { label: 'Most expensive', value: mostExpensive ? (mostExpensive.name || 'Attendee') : '—' },
            { label: 'Total attendees', value: attendees.length },
          ].map(stat => (
            <div key={stat.label} style={{
              flex: '1 1 160px', padding: '14px 18px',
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
            }}>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>{stat.label}</div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{stat.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* ── Fun comparisons ── */}
      {totalCost > 0 && (
        <div style={{ marginTop: '16px', maxWidth: '720px' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '8px' }}>This meeting costs the same as:</p>
          <div style={{
            display: 'flex', gap: '10px', flexWrap: 'wrap',
            padding: '14px 18px',
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
          }}>
            {[
              { emoji: '☕', label: `${coffees} cups of coffee` },
              { emoji: '🍱', label: `${foodDays} days of food` },
              { emoji: '💻', label: `${freelanceHours} freelance hours` },
            ].map(c => (
              <span key={c.label} style={{
                padding: '5px 12px', borderRadius: '999px',
                background: 'var(--brand-dim)', border: '1px solid rgba(46,126,239,0.2)',
                color: 'var(--brand)', fontSize: '13px', fontWeight: 500,
              }}>
                {c.emoji} {c.label}
              </span>
            ))}
          </div>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
