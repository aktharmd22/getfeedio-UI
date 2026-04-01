import React, { useState, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { PieChart, Pie, Cell, Tooltip as RTooltip, ResponsiveContainer, Legend } from 'recharts'
import { Plus, X, ChevronLeft, ChevronRight, Copy, Pencil, Check } from 'lucide-react'

const LS_KEY = 'gf_budget_planner'
const COLOURS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316', '#84cc16']
const CURRENCIES = ['₹', '$', '€', '£']

function loadData() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { months: {} }
}

function saveData(d) {
  localStorage.setItem(LS_KEY, JSON.stringify(d))
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function monthLabel(date) {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

function defaultMonth() {
  return { income: 0, currency: '₹', categories: [] }
}

function newCategory(index) {
  return {
    id: Date.now().toString() + index,
    name: '',
    budgeted: 0,
    spent: 0,
    colour: COLOURS[index % COLOURS.length],
  }
}

export default function BudgetPlanner() {
  const [data, setData] = useState(loadData)
  const [currentDate, setCurrentDate] = useState(() => {
    const d = new Date()
    d.setDate(1)
    return d
  })
  const [editingIncome, setEditingIncome] = useState(false)
  const [incomeInput, setIncomeInput] = useState('')
  const [editingRow, setEditingRow] = useState(null) // { id, field }

  const key = monthKey(currentDate)
  const month = data.months[key] || defaultMonth()

  const persist = useCallback((nextData) => {
    setData(nextData)
    saveData(nextData)
  }, [])

  const updateMonth = useCallback((updater) => {
    const prev = data.months[key] || defaultMonth()
    const next = { ...data, months: { ...data.months, [key]: updater(prev) } }
    persist(next)
  }, [data, key, persist])

  const prevMonth = () => {
    const d = new Date(currentDate)
    d.setMonth(d.getMonth() - 1)
    setCurrentDate(d)
  }

  const nextMonth = () => {
    const d = new Date(currentDate)
    d.setMonth(d.getMonth() + 1)
    setCurrentDate(d)
  }

  const setIncome = (val) => {
    updateMonth((m) => ({ ...m, income: parseFloat(val) || 0 }))
  }

  const setCurrency = (c) => {
    updateMonth((m) => ({ ...m, currency: c }))
  }

  const addCategory = () => {
    updateMonth((m) => ({
      ...m,
      categories: [...m.categories, newCategory(m.categories.length)],
    }))
  }

  const removeCategory = (id) => {
    updateMonth((m) => ({ ...m, categories: m.categories.filter((c) => c.id !== id) }))
  }

  const updateCategory = (id, field, value) => {
    updateMonth((m) => ({
      ...m,
      categories: m.categories.map((c) =>
        c.id === id ? { ...c, [field]: field === 'name' ? value : parseFloat(value) || 0 } : c
      ),
    }))
  }

  const copyToNext = () => {
    const next = new Date(currentDate)
    next.setMonth(next.getMonth() + 1)
    const nextKey = monthKey(next)
    const copied = {
      ...month,
      categories: month.categories.map((c) => ({ ...c, spent: 0 })),
    }
    const nextData = { ...data, months: { ...data.months, [nextKey]: copied } }
    persist(nextData)
    setCurrentDate(next)
  }

  const cur = month.currency
  const totalBudgeted = month.categories.reduce((a, c) => a + c.budgeted, 0)
  const totalSpent = month.categories.reduce((a, c) => a + c.spent, 0)
  const remaining = totalBudgeted - totalSpent
  const unallocated = month.income - totalBudgeted

  const pieData = month.categories
    .filter((c) => c.spent > 0)
    .map((c) => ({ name: c.name || 'Unnamed', value: c.spent, colour: c.colour }))

  const fmt = (n) => `${cur}${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

  return (
    <ToolWrapper slug="budget-planner">
      {/* Month navigator */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={prevMonth} style={navBtn}>
            <ChevronLeft size={18} />
          </button>
          <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', minWidth: '160px', textAlign: 'center' }}>
            {monthLabel(currentDate)}
          </span>
          <button onClick={nextMonth} style={navBtn}>
            <ChevronRight size={18} />
          </button>
        </div>
        <button onClick={copyToNext} style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          padding: '7px 14px', borderRadius: 'var(--radius)',
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          color: 'var(--text-2)', fontSize: '13px', fontWeight: 500, cursor: 'pointer',
        }}>
          <Copy size={14} /> Copy to next month
        </button>
      </div>

      {/* Income row */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '14px 18px', marginBottom: '24px',
        background: 'var(--surface-2)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
      }}>
        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-2)', flex: 1 }}>Monthly Income</span>
        {/* Currency */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {CURRENCIES.map((c) => (
            <button key={c} onClick={() => setCurrency(c)} style={{
              padding: '5px 10px', borderRadius: 'var(--radius)',
              border: `1px solid ${month.currency === c ? 'var(--brand)' : 'var(--border)'}`,
              background: month.currency === c ? 'var(--brand-dim)' : 'transparent',
              color: month.currency === c ? 'var(--brand)' : 'var(--text-3)',
              fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            }}>{c}</button>
          ))}
        </div>
        {editingIncome ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              autoFocus
              type="number"
              value={incomeInput}
              onChange={(e) => setIncomeInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Escape') { setIncome(incomeInput); setEditingIncome(false) } }}
              style={{
                width: '120px', padding: '6px 10px',
                background: 'var(--surface)', border: '1px solid var(--brand)',
                borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '15px',
                fontWeight: 700, outline: 'none',
              }}
            />
            <button onClick={() => { setIncome(incomeInput); setEditingIncome(false) }} style={iconBtn}>
              <Check size={16} color="var(--success)" />
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>
              {fmt(month.income)}
            </span>
            <button onClick={() => { setIncomeInput(month.income || ''); setEditingIncome(true) }} style={iconBtn}>
              <Pencil size={14} color="var(--text-3)" />
            </button>
          </div>
        )}
      </div>

      {/* Summary cards */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {[
          { label: 'Total Budgeted', value: fmt(totalBudgeted), color: 'var(--brand)' },
          { label: 'Total Spent', value: fmt(totalSpent), color: totalSpent > totalBudgeted ? 'var(--danger)' : 'var(--text)' },
          { label: 'Remaining', value: fmt(remaining), color: remaining >= 0 ? 'var(--success)' : 'var(--danger)' },
          { label: 'Unallocated', value: fmt(unallocated), color: unallocated < 0 ? 'var(--danger)' : 'var(--text-2)' },
        ].map((s) => (
          <div key={s.label} style={{
            flex: '1 1 130px', padding: '12px 16px',
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
          }}>
            <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: s.color, fontFamily: 'var(--font-mono)' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Categories table */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '24px' }}>
        {/* Table header */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 110px 110px 100px 36px', gap: '0', padding: '10px 16px', background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
          {['Category', 'Budgeted', 'Spent', 'Remaining', 'Progress', ''].map((h) => (
            <span key={h} style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</span>
          ))}
        </div>

        {month.categories.length === 0 && (
          <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-3)', fontSize: '14px' }}>
            No categories yet. Add one below.
          </div>
        )}

        {month.categories.map((cat, i) => {
          const rem = cat.budgeted - cat.spent
          const pct = cat.budgeted > 0 ? Math.min(cat.spent / cat.budgeted, 1) : 0
          return (
            <div key={cat.id} style={{
              display: 'grid', gridTemplateColumns: '1fr 110px 110px 110px 100px 36px',
              alignItems: 'center', gap: '0',
              padding: '10px 16px',
              borderBottom: i < month.categories.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              {/* Name */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: cat.colour, flexShrink: 0 }} />
                <input
                  value={cat.name}
                  onChange={(e) => updateCategory(cat.id, 'name', e.target.value)}
                  placeholder="Category name"
                  style={inlineInput}
                />
              </div>
              {/* Budgeted */}
              <input
                type="number"
                value={cat.budgeted || ''}
                onChange={(e) => updateCategory(cat.id, 'budgeted', e.target.value)}
                placeholder="0"
                style={{ ...inlineInput, fontFamily: 'var(--font-mono)', fontSize: '13px' }}
              />
              {/* Spent */}
              <input
                type="number"
                value={cat.spent || ''}
                onChange={(e) => updateCategory(cat.id, 'spent', e.target.value)}
                placeholder="0"
                style={{ ...inlineInput, fontFamily: 'var(--font-mono)', fontSize: '13px' }}
              />
              {/* Remaining */}
              <span style={{
                fontSize: '13px', fontWeight: 600, fontFamily: 'var(--font-mono)',
                color: rem >= 0 ? 'var(--success)' : 'var(--danger)',
              }}>
                {fmt(rem)}
              </span>
              {/* Progress */}
              <div style={{ paddingRight: '8px' }}>
                <div style={{ height: '6px', borderRadius: '99px', background: 'var(--surface-2)', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: '99px',
                    width: `${pct * 100}%`,
                    background: pct >= 1 ? 'var(--danger)' : pct > 0.75 ? '#f59e0b' : 'var(--brand)',
                    transition: 'width 300ms ease',
                  }} />
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '2px', textAlign: 'right' }}>
                  {Math.round(pct * 100)}%
                </div>
              </div>
              {/* Remove */}
              <button onClick={() => removeCategory(cat.id)} style={{ ...iconBtn, justifySelf: 'center' }}>
                <X size={15} color="var(--text-3)" />
              </button>
            </div>
          )
        })}

        <div style={{ padding: '12px 16px', borderTop: month.categories.length > 0 ? '1px solid var(--border)' : 'none' }}>
          <button onClick={addCategory} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'none', border: '1px dashed var(--border)',
            borderRadius: 'var(--radius)', padding: '7px 14px',
            color: 'var(--text-2)', fontSize: '13px', cursor: 'pointer',
            width: '100%', justifyContent: 'center',
          }}>
            <Plus size={15} /> Add category
          </button>
        </div>
      </div>

      {/* Pie chart */}
      {pieData.length > 0 && (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-2)', margin: '0 0 16px' }}>Spending Breakdown</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={2}
                dataKey="value"
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.colour} />
                ))}
              </Pie>
              <RTooltip
                formatter={(value) => [`${cur}${value.toLocaleString()}`, 'Spent']}
                contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '13px' }}
              />
              <Legend
                formatter={(value) => <span style={{ fontSize: '12px', color: 'var(--text-2)' }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </ToolWrapper>
  )
}

const navBtn = {
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  width: '34px', height: '34px', borderRadius: 'var(--radius)',
  background: 'var(--surface-2)', border: '1px solid var(--border)',
  color: 'var(--text-2)', cursor: 'pointer',
}

const iconBtn = {
  background: 'none', border: 'none', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: '4px',
}

const inlineInput = {
  width: '100%', background: 'transparent', border: 'none',
  color: 'var(--text)', fontSize: '14px', outline: 'none',
  padding: '2px 4px', borderRadius: '4px',
}
