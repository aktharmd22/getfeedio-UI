import React, { useState, useEffect, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Plus, X, Flame, Check, ChevronDown } from 'lucide-react'

const LS_KEY = 'gf_habit_tracker'
const EMOJIS = ['✅', '💪', '📚', '🏃', '🧘', '💧', '🥗', '😴', '🎯', '🎨']
const COLOURS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316', '#84cc16']

function loadData() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { habits: [] }
}

function saveData(data) {
  localStorage.setItem(LS_KEY, JSON.stringify(data))
}

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function formatDate(d) {
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

function calcStreak(logs) {
  let streak = 0
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  while (true) {
    const key = d.toISOString().slice(0, 10)
    if (logs[key]) {
      streak++
      d.setDate(d.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}

function calcLongestStreak(logs) {
  const keys = Object.keys(logs).filter((k) => logs[k]).sort()
  if (!keys.length) return 0
  let max = 1, cur = 1
  for (let i = 1; i < keys.length; i++) {
    const prev = new Date(keys[i - 1])
    const curr = new Date(keys[i])
    const diff = (curr - prev) / 86400000
    if (diff === 1) {
      cur++
      if (cur > max) max = cur
    } else {
      cur = 1
    }
  }
  return max
}

// Build 52 weeks × 7 days grid
function buildHeatmapGrid(habits) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  // Start from 52 weeks ago, aligned to Sunday
  const start = new Date(today)
  start.setDate(start.getDate() - 363 - start.getDay())

  const grid = [] // grid[col][row]
  for (let col = 0; col < 53; col++) {
    const week = []
    for (let row = 0; row < 7; row++) {
      const d = new Date(start)
      d.setDate(start.getDate() + col * 7 + row)
      const key = d.toISOString().slice(0, 10)
      const count = habits.reduce((acc, h) => acc + (h.logs[key] ? 1 : 0), 0)
      week.push({ key, count, future: d > today })
    }
    grid.push(week)
  }
  return grid
}

function heatColour(count, maxHabits) {
  if (count === 0) return 'var(--surface-2)'
  const ratio = Math.min(count / Math.max(maxHabits, 1), 1)
  const alpha = 0.2 + ratio * 0.8
  return `rgba(99,102,241,${alpha.toFixed(2)})`
}

export default function HabitTracker() {
  const [data, setData] = useState(loadData)
  const [showModal, setShowModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newEmoji, setNewEmoji] = useState('✅')
  const [newColour, setNewColour] = useState(COLOURS[0])
  const [tooltip, setTooltip] = useState(null)

  const persist = useCallback((next) => {
    setData(next)
    saveData(next)
  }, [])

  const today = todayKey()
  const { habits } = data

  const toggleToday = (id) => {
    const next = {
      ...data,
      habits: data.habits.map((h) =>
        h.id === id ? { ...h, logs: { ...h.logs, [today]: !h.logs[today] } } : h
      ),
    }
    persist(next)
  }

  const addHabit = () => {
    if (!newName.trim()) return
    const next = {
      ...data,
      habits: [
        ...data.habits,
        {
          id: Date.now().toString(),
          name: newName.trim(),
          emoji: newEmoji,
          colour: newColour,
          createdAt: today,
          logs: {},
        },
      ],
    }
    persist(next)
    setNewName('')
    setNewEmoji('✅')
    setNewColour(COLOURS[0])
    setShowModal(false)
  }

  const removeHabit = (id) => {
    persist({ ...data, habits: data.habits.filter((h) => h.id !== id) })
  }

  const completedToday = habits.filter((h) => h.logs[today]).length
  const allLogs = habits.reduce((acc, h) => {
    Object.keys(h.logs).forEach((k) => {
      if (h.logs[k]) acc[k] = (acc[k] || 0) + 1
    })
    return acc
  }, {})
  const longestStreak = calcLongestStreak(
    Object.fromEntries(Object.entries(allLogs).map(([k, v]) => [k, v > 0]))
  )
  const grid = buildHeatmapGrid(habits)
  const maxHabits = Math.max(habits.length, 1)

  return (
    <ToolWrapper slug="habit-tracker">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
            Today
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-3)', margin: '2px 0 0' }}>
            {formatDate(new Date())}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '8px 16px', borderRadius: 'var(--radius)',
            background: 'var(--brand)', color: '#fff',
            border: 'none', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
          }}
        >
          <Plus size={16} /> Add habit
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {[
          { label: 'Longest streak', value: `${longestStreak} days` },
          { label: 'Done today', value: `${completedToday} / ${habits.length}` },
          { label: 'Active habits', value: habits.length },
        ].map((s) => (
          <div key={s.label} style={{
            flex: '1 1 140px', padding: '12px 16px',
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
          }}>
            <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--brand)' }}>{s.value}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Habit rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '32px' }}>
        {habits.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '40px 20px',
            color: 'var(--text-3)', fontSize: '14px',
            background: 'var(--surface-2)', borderRadius: 'var(--radius-lg)',
            border: '1px dashed var(--border)',
          }}>
            No habits yet. Click "Add habit" to get started.
          </div>
        )}
        {habits.map((h) => {
          const streak = calcStreak(h.logs)
          const done = !!h.logs[today]
          return (
            <div key={h.id} style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '12px 16px',
              background: 'var(--surface)', border: `1px solid ${done ? h.colour + '55' : 'var(--border)'}`,
              borderRadius: 'var(--radius-lg)',
              transition: 'border-color 200ms',
            }}>
              <span style={{ fontSize: '24px', flexShrink: 0 }}>{h.emoji}</span>
              <span style={{ flex: 1, fontSize: '15px', fontWeight: 500, color: 'var(--text)' }}>{h.name}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--text-3)', minWidth: '54px' }}>
                <Flame size={14} color={streak > 0 ? '#f59e0b' : 'var(--text-3)'} />
                {streak}
              </span>
              {/* Today checkbox */}
              <button
                onClick={() => toggleToday(h.id)}
                style={{
                  width: '36px', height: '36px', borderRadius: 'var(--radius)',
                  border: `2px solid ${done ? h.colour : 'var(--border)'}`,
                  background: done ? h.colour : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', flexShrink: 0, transition: 'all 150ms',
                }}
              >
                {done && <Check size={18} color="#fff" strokeWidth={3} />}
              </button>
              <button
                onClick={() => removeHabit(h.id)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-3)', padding: '4px', display: 'flex', alignItems: 'center',
                }}
              >
                <X size={15} />
              </button>
            </div>
          )
        })}
      </div>

      {/* Heatmap */}
      <div style={{ marginBottom: '8px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '12px' }}>
          Activity — last 52 weeks
        </h3>
        <div style={{ overflowX: 'auto', paddingBottom: '8px' }}>
          <div style={{ display: 'flex', gap: '3px' }}>
            {grid.map((week, ci) => (
              <div key={ci} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {week.map((cell) => (
                  <div
                    key={cell.key}
                    title={`${cell.key}: ${cell.count} habit${cell.count !== 1 ? 's' : ''} completed`}
                    style={{
                      width: '11px', height: '11px',
                      borderRadius: '2px',
                      background: cell.future ? 'transparent' : heatColour(cell.count, maxHabits),
                      border: cell.future ? 'none' : '1px solid rgba(0,0,0,0.06)',
                      cursor: cell.count > 0 ? 'pointer' : 'default',
                      flexShrink: 0,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>Less</span>
          {[0, 0.25, 0.5, 0.75, 1].map((r) => (
            <div key={r} style={{
              width: '11px', height: '11px', borderRadius: '2px',
              background: r === 0 ? 'var(--surface-2)' : `rgba(99,102,241,${0.2 + r * 0.8})`,
              border: '1px solid rgba(0,0,0,0.06)',
            }} />
          ))}
          <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>More</span>
        </div>
      </div>

      {/* Add Habit Modal */}
      {showModal && (
        <div
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '24px',
            width: '100%', maxWidth: '400px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>New Habit</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex' }}>
                <X size={18} />
              </button>
            </div>

            {/* Name */}
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>
              Habit name
            </label>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Read 20 pages"
              onKeyDown={(e) => e.key === 'Enter' && addHabit()}
              style={{
                width: '100%', padding: '9px 12px', marginBottom: '16px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '14px',
                outline: 'none', boxSizing: 'border-box',
              }}
            />

            {/* Emoji */}
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>
              Icon
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => setNewEmoji(e)}
                  style={{
                    fontSize: '22px', width: '40px', height: '40px',
                    borderRadius: 'var(--radius)', cursor: 'pointer',
                    border: `2px solid ${newEmoji === e ? 'var(--brand)' : 'var(--border)'}`,
                    background: newEmoji === e ? 'var(--brand-dim)' : 'var(--surface-2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  {e}
                </button>
              ))}
            </div>

            {/* Color */}
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>
              Color
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
              {COLOURS.map((c) => (
                <button
                  key={c}
                  onClick={() => setNewColour(c)}
                  style={{
                    width: '28px', height: '28px', borderRadius: '50%',
                    background: c, cursor: 'pointer',
                    border: newColour === c ? '3px solid var(--text)' : '3px solid transparent',
                    outline: 'none',
                  }}
                />
              ))}
            </div>

            <button
              onClick={addHabit}
              disabled={!newName.trim()}
              style={{
                width: '100%', padding: '10px',
                background: newName.trim() ? 'var(--brand)' : 'var(--surface-2)',
                color: newName.trim() ? '#fff' : 'var(--text-3)',
                border: 'none', borderRadius: 'var(--radius)',
                fontSize: '14px', fontWeight: 600, cursor: newName.trim() ? 'pointer' : 'default',
              }}
            >
              Add Habit
            </button>
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
