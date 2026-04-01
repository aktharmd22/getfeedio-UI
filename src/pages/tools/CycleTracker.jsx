import React, { useState, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight, Lock, Trash2, TrendingUp } from 'lucide-react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

const LS_KEY = 'gf_cycle_tracker'

const DEFAULT_STATE = {
  cycles: [],
  avgCycleLength: 28,
  avgPeriodLength: 5,
}

function loadData() {
  try { return { ...DEFAULT_STATE, ...JSON.parse(localStorage.getItem(LS_KEY) || '{}') } } catch { return DEFAULT_STATE }
}

function saveData(d) {
  localStorage.setItem(LS_KEY, JSON.stringify(d))
}

function toDateStr(date) {
  return date.toISOString().slice(0, 10)
}

function fromDateStr(str) {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function addDays(dateStr, n) {
  const d = fromDateStr(dateStr)
  d.setDate(d.getDate() + n)
  return toDateStr(d)
}

function daysBetween(a, b) {
  return Math.round((fromDateStr(b) - fromDateStr(a)) / 86400000)
}

function calcStats(cycles) {
  if (cycles.length < 1) return { avgCycle: 28, avgPeriod: 5 }
  const periods = cycles.map(c => {
    if (c.startDate && c.endDate) return daysBetween(c.startDate, c.endDate) + 1
    return 5
  })
  const avgPeriod = Math.round(periods.reduce((a, b) => a + b, 0) / periods.length) || 5

  const cycleLengths = []
  const sorted = [...cycles].sort((a, b) => a.startDate > b.startDate ? 1 : -1)
  for (let i = 1; i < sorted.length; i++) {
    const len = daysBetween(sorted[i - 1].startDate, sorted[i].startDate)
    if (len > 10 && len < 60) cycleLengths.push(len)
  }
  const avgCycle = cycleLengths.length > 0 ? Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length) : 28

  return { avgCycle, avgPeriod }
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const SHORT_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function getPredictions(cycles, avgCycle, avgPeriod) {
  if (cycles.length === 0) return null
  const sorted = [...cycles].sort((a, b) => a.startDate > b.startDate ? 1 : -1)
  const lastStart = sorted[sorted.length - 1].startDate
  const nextStart = addDays(lastStart, avgCycle)
  const fertileStart = addDays(nextStart, -14 - 2)
  const fertileEnd = addDays(nextStart, -14 + 2)
  const ovulation = addDays(nextStart, -14)
  const today = toDateStr(new Date())
  const daysUntil = daysBetween(today, nextStart)

  return { nextStart, daysUntil, fertileStart, fertileEnd, ovulation, avgPeriod, avgCycle }
}

function fmtDate(str) {
  if (!str) return ''
  const d = fromDateStr(str)
  return `${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getDate()}`
}

export default function CycleTracker() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('cycle-tracker')
  const [state, setState] = useState(loadData)
  const [calMonth, setCalMonth] = useState(() => { const n = new Date(); return { year: n.getFullYear(), month: n.getMonth() } })
  const [todayLog, setTodayLog] = useState({ cramps: false, mood: 'neutral', flow: 'medium' })

  const today = toDateStr(new Date())

  const persist = useCallback((next) => {
    setState(next)
    saveData(next)
  }, [])

  // Collect all period days across cycles
  const periodDays = new Set()
  state.cycles.forEach(c => {
    if (!c.startDate) return
    const end = c.endDate || addDays(c.startDate, state.avgPeriodLength - 1)
    let cur = c.startDate
    while (cur <= end) { periodDays.add(cur); cur = addDays(cur, 1) }
  })

  const preds = getPredictions(state.cycles, state.avgCycleLength, state.avgPeriodLength)

  // Build prediction sets
  const predPeriodDays = new Set()
  const fertileDays = new Set()
  let ovulationDay = null

  if (preds) {
    // Predicted period
    let cur = preds.nextStart
    for (let i = 0; i < preds.avgPeriod; i++) { predPeriodDays.add(cur); cur = addDays(cur, 1) }
    // Fertile window
    cur = preds.fertileStart
    while (cur <= preds.fertileEnd) { fertileDays.add(cur); cur = addDays(cur, 1) }
    ovulationDay = preds.ovulation
  }

  // Toggle a day as period day
  const toggleDay = (dateStr) => {
    recordUsage()
    const inPeriod = periodDays.has(dateStr)
    let cycles = [...state.cycles]

    if (inPeriod) {
      // Remove from whichever cycle it belongs to
      cycles = cycles.map(c => {
        const end = c.endDate || addDays(c.startDate, state.avgPeriodLength - 1)
        if (dateStr >= c.startDate && dateStr <= end) {
          if (dateStr === c.startDate && dateStr === end) return null // remove entire
          if (dateStr === c.startDate) return { ...c, startDate: addDays(dateStr, 1) }
          if (dateStr === end || !c.endDate) return { ...c, endDate: addDays(dateStr, -1) }
          return c
        }
        return c
      }).filter(Boolean)
    } else {
      // Check if adjacent to an existing cycle
      const prevDay = addDays(dateStr, -1)
      const nextDay = addDays(dateStr, 1)
      let merged = false
      cycles = cycles.map(c => {
        const end = c.endDate || addDays(c.startDate, state.avgPeriodLength - 1)
        if (dateStr === nextDay) { merged = true; return { ...c, startDate: dateStr } } // extend start back
        if (addDays(end, 1) === dateStr) { merged = true; return { ...c, endDate: dateStr } } // extend end forward
        return c
      })
      if (!merged) cycles.push({ id: Date.now(), startDate: dateStr, endDate: dateStr, symptoms: [], flow: 'medium', notes: '' })
    }

    // Recalculate averages
    const { avgCycle, avgPeriod } = calcStats(cycles)
    persist({ ...state, cycles, avgCycleLength: avgCycle, avgPeriodLength: avgPeriod })
  }

  // Build calendar grid
  const { year, month } = calMonth
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(toDateStr(new Date(year, month, d)))
  }

  const getDayStyle = (dateStr) => {
    const base = {
      width: '32px', height: '32px', borderRadius: '6px', display: 'flex',
      alignItems: 'center', justifyContent: 'center', fontSize: '12px',
      cursor: 'pointer', fontWeight: 500, position: 'relative',
      border: dateStr === today ? '2px solid var(--brand)' : '2px solid transparent',
      transition: 'transform 100ms',
      userSelect: 'none',
    }
    if (periodDays.has(dateStr)) return { ...base, background: '#ef4444', color: '#fff' }
    if (dateStr === ovulationDay) return { ...base, background: '#fbbf24', color: '#1a1a1a' }
    if (fertileDays.has(dateStr)) return { ...base, background: '#bfdbfe', color: '#1e40af' }
    if (predPeriodDays.has(dateStr)) return { ...base, background: '#fecdd3', color: '#9f1239' }
    return { ...base, background: 'var(--surface-2)', color: 'var(--text)' }
  }

  const removeCycle = (id) => {
    const cycles = state.cycles.filter(c => c.id !== id)
    const { avgCycle, avgPeriod } = calcStats(cycles)
    persist({ ...state, cycles, avgCycleLength: avgCycle, avgPeriodLength: avgPeriod })
  }

  const chipStyle = (active, color) => ({
    padding: '5px 12px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer',
    border: `1px solid ${active ? color : 'var(--border)'}`,
    background: active ? color + '22' : 'var(--surface-2)',
    color: active ? color : 'var(--text-2)', fontWeight: 500, transition: 'all 120ms',
  })

  const logToday = () => {
    recordUsage()
    const existing = state.cycles.find(c => {
      const end = c.endDate || addDays(c.startDate, state.avgPeriodLength - 1)
      return today >= c.startDate && today <= end
    })
    if (existing) {
      const cycles = state.cycles.map(c => c.id === existing.id
        ? { ...c, flow: todayLog.flow, symptoms: todayLog.cramps ? ['cramps'] : [] }
        : c)
      persist({ ...state, cycles })
    } else {
      const cycles = [...state.cycles, { id: Date.now(), startDate: today, endDate: today, symptoms: todayLog.cramps ? ['cramps'] : [], flow: todayLog.flow, notes: '' }]
      const { avgCycle, avgPeriod } = calcStats(cycles)
      persist({ ...state, cycles, avgCycleLength: avgCycle, avgPeriodLength: avgPeriod })
    }
  }

  const sortedCycles = [...state.cycles].sort((a, b) => b.startDate > a.startDate ? 1 : -1)

  return (
    <ToolWrapper slug="cycle-tracker">
      {/* Privacy banner */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px',
        background: 'rgba(5,150,105,0.1)', border: '1px solid rgba(5,150,105,0.25)',
        borderRadius: 'var(--radius)', marginBottom: '20px', fontSize: '13px', color: '#065f46',
      }}>
        <Lock size={14} /> 100% private — all data stays on this device only. Nothing is ever sent to any server.
      </div>

      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>

        {/* ── LEFT: Calendar + Log ── */}
        <div style={{ flex: '1 1 340px', minWidth: '280px' }}>

          {/* Calendar */}
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '16px', marginBottom: '16px' }}>
            {/* Month nav */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <button onClick={() => setCalMonth(({ year, month }) => month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 })}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-2)', padding: '4px' }}>
                <ChevronLeft size={16} />
              </button>
              <span style={{ fontWeight: 700, fontSize: '15px' }}>{MONTH_NAMES[month]} {year}</span>
              <button onClick={() => setCalMonth(({ year, month }) => month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 })}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-2)', padding: '4px' }}>
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Day headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '4px' }}>
              {SHORT_DAYS.map(d => (
                <div key={d} style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-3)', fontWeight: 600, paddingBottom: '4px' }}>{d}</div>
              ))}
            </div>

            {/* Day cells */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '3px' }}>
              {cells.map((dateStr, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'center' }}>
                  {dateStr ? (
                    <div onClick={() => toggleDay(dateStr)} style={getDayStyle(dateStr)} title={
                      periodDays.has(dateStr) ? 'Period day (click to remove)' :
                      dateStr === ovulationDay ? 'Predicted ovulation' :
                      fertileDays.has(dateStr) ? 'Fertile window' :
                      predPeriodDays.has(dateStr) ? 'Predicted period' : 'Click to mark as period day'
                    }>
                      {fromDateStr(dateStr).getDate()}
                      {dateStr === ovulationDay && <span style={{ position: 'absolute', bottom: '1px', right: '1px', fontSize: '7px' }}>★</span>}
                    </div>
                  ) : <div style={{ width: '32px', height: '32px' }} />}
                </div>
              ))}
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px', fontSize: '11px', color: 'var(--text-2)' }}>
              {[
                { color: '#ef4444', label: 'Period' },
                { color: '#fecdd3', label: 'Predicted' },
                { color: '#bfdbfe', label: 'Fertile' },
                { color: '#fbbf24', label: 'Ovulation ★' },
              ].map(({ color, label }) => (
                <span key={label} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '2px', background: color, flexShrink: 0 }} />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Log Today */}
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '16px' }}>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '12px' }}>Log Today</div>

            <div style={{ marginBottom: '10px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '6px', fontWeight: 500 }}>Cramps</div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[true, false].map(v => (
                  <button key={String(v)} onClick={() => setTodayLog(l => ({ ...l, cramps: v }))}
                    style={chipStyle(todayLog.cramps === v, '#ef4444')}>
                    {v ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '10px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '6px', fontWeight: 500 }}>Mood</div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {['good', 'neutral', 'bad'].map(m => (
                  <button key={m} onClick={() => setTodayLog(l => ({ ...l, mood: m }))}
                    style={chipStyle(todayLog.mood === m, '#7c3aed')}>
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '6px', fontWeight: 500 }}>Flow</div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {['light', 'medium', 'heavy'].map(f => (
                  <button key={f} onClick={() => setTodayLog(l => ({ ...l, flow: f }))}
                    style={chipStyle(todayLog.flow === f, '#ef4444')}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={logToday} style={{
              width: '100%', padding: '9px', borderRadius: 'var(--radius)',
              background: 'var(--brand)', color: '#fff', border: 'none',
              fontWeight: 600, fontSize: '13px', cursor: 'pointer',
            }}>
              Save Today's Log
            </button>
          </div>
        </div>

        {/* ── RIGHT: Predictions + Stats + History ── */}
        <div style={{ flex: '1 1 280px', minWidth: '260px', display: 'flex', flexDirection: 'column', gap: '14px' }}>

          {/* Predictions */}
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '16px' }}>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={15} color="var(--brand)" /> Predictions
            </div>
            {preds ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <PredRow label="Next Period"
                  value={preds.daysUntil <= 0 ? `Due now (${fmtDate(preds.nextStart)})` : `in ${preds.daysUntil} days (${fmtDate(preds.nextStart)})`}
                  color="#ef4444" />
                <PredRow label="Fertile Window"
                  value={`${fmtDate(preds.fertileStart)} – ${fmtDate(preds.fertileEnd)}`}
                  color="#3b82f6" />
                <PredRow label="Estimated Ovulation"
                  value={`~${fmtDate(preds.ovulation)}`}
                  color="#f59e0b" />
              </div>
            ) : (
              <div style={{ fontSize: '13px', color: 'var(--text-2)', textAlign: 'center', padding: '12px 0' }}>
                Log at least one cycle to see predictions.<br />Click any day on the calendar to mark it.
              </div>
            )}
          </div>

          {/* Stats */}
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '16px' }}>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '12px' }}>Stats</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
              <StatCard label="Avg Cycle" value={`${state.avgCycleLength}d`} />
              <StatCard label="Avg Period" value={`${state.avgPeriodLength}d`} />
              <StatCard label="Cycles" value={state.cycles.length} />
            </div>
          </div>

          {/* History */}
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '16px' }}>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '12px' }}>Cycle History</div>
            {sortedCycles.length === 0 ? (
              <div style={{ fontSize: '13px', color: 'var(--text-2)' }}>No cycles logged yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' }}>
                {sortedCycles.map(c => {
                  const endLabel = c.endDate || addDays(c.startDate, state.avgPeriodLength - 1)
                  const len = daysBetween(c.startDate, endLabel) + 1
                  return (
                    <div key={c.id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '8px 10px', borderRadius: 'var(--radius)',
                      background: 'var(--surface)', border: '1px solid var(--border)',
                    }}>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 600 }}>{fmtDate(c.startDate)} – {fmtDate(endLabel)}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-2)' }}>{len} day{len !== 1 ? 's' : ''} · {c.flow} flow</div>
                      </div>
                      <button onClick={() => removeCycle(c.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: '4px' }}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}

function PredRow({ label, value, color }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      <div style={{ fontSize: '11px', color: 'var(--text-3)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
      <div style={{ fontSize: '14px', fontWeight: 600, color }}>{value}</div>
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div style={{ textAlign: 'center', padding: '10px 8px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
      <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--brand)', fontFamily: 'var(--font-mono)' }}>{value}</div>
      <div style={{ fontSize: '11px', color: 'var(--text-2)', marginTop: '2px' }}>{label}</div>
    </div>
  )
}
