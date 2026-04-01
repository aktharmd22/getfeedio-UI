import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Plus, Trash2, Users, ArrowRight, Clock, ChevronDown } from 'lucide-react'

const TIP_OPTIONS = [0, 5, 10, 15, 18, 20]
const CURRENCIES = ['₹', '$', '€', '£']

function generateId() {
  return Math.random().toString(36).slice(2, 9)
}

function defaultPerson(n) {
  return { id: generateId(), name: `Person ${n}`, mode: 'equal', custom: '' }
}

function calcDebts(people, total, paidById) {
  if (!paidById) return []
  const payer = people.find(p => p.id === paidById)
  if (!payer) return []

  const debts = []
  people.forEach(p => {
    if (p.id === paidById) return
    const share = parseFloat(p._share) || 0
    if (share > 0) {
      debts.push({ from: p.name, to: payer.name, amount: share })
    }
  })
  return debts
}

export default function BillSplitter() {
  const [currency, setCurrency] = useState('₹')
  const [billAmount, setBillAmount] = useState('')
  const [tipMode, setTipMode] = useState(10)
  const [customTip, setCustomTip] = useState('')
  const [people, setPeople] = useState([defaultPerson(1), defaultPerson(2), defaultPerson(3)])
  const [paidById, setPaidById] = useState('')
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('gf_bill_history') || '[]') } catch { return [] }
  })

  const bill = parseFloat(billAmount) || 0
  const tipPct = tipMode === 'custom' ? (parseFloat(customTip) || 0) : tipMode
  const tipAmount = bill * tipPct / 100
  const total = bill + tipAmount

  // Calculate shares
  const customPeople = people.filter(p => p.mode === 'custom')
  const equalPeople = people.filter(p => p.mode === 'equal')
  const customTotal = customPeople.reduce((sum, p) => sum + (parseFloat(p.custom) || 0), 0)
  const remaining = Math.max(0, total - customTotal)
  const equalShare = equalPeople.length > 0 ? remaining / equalPeople.length : 0

  const enriched = people.map(p => ({
    ...p,
    _share: p.mode === 'equal' ? equalShare : (parseFloat(p.custom) || 0),
  }))

  const debts = calcDebts(enriched, total, paidById)

  const addPerson = () => setPeople(prev => [...prev, defaultPerson(prev.length + 1)])
  const removePerson = (id) => setPeople(prev => prev.filter(p => p.id !== id))
  const updatePerson = (id, field, value) => setPeople(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p))

  const saveSplit = () => {
    if (!bill) return
    const entry = {
      id: generateId(),
      date: new Date().toLocaleDateString(),
      bill: `${currency}${bill.toFixed(2)}`,
      total: `${currency}${total.toFixed(2)}`,
      people: enriched.map(p => ({ name: p.name, share: `${currency}${p._share.toFixed(2)}` })),
    }
    const next = [entry, ...history].slice(0, 5)
    setHistory(next)
    localStorage.setItem('gf_bill_history', JSON.stringify(next))
  }

  const fmt = (n) => `${currency}${n.toFixed(2)}`

  const inputStyle = {
    padding: '9px 12px', background: 'var(--surface-2)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius)',
    color: 'var(--text)', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
  }

  return (
    <ToolWrapper slug="bill-splitter">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', alignItems: 'start' }}>

        {/* LEFT: Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Bill amount + currency */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '16px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
              Bill Amount
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                style={{ ...inputStyle, width: '60px', cursor: 'pointer' }}
              >
                {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input
                type="number"
                placeholder="0.00"
                value={billAmount}
                onChange={e => setBillAmount(e.target.value)}
                style={{ ...inputStyle, flex: 1, fontSize: '20px', fontWeight: 700, fontFamily: 'var(--font-mono)' }}
                min="0"
              />
            </div>
          </div>

          {/* Tip selector */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '16px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
              Tip
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: tipMode === 'custom' ? '10px' : '0' }}>
              {TIP_OPTIONS.map(t => (
                <button key={t} onClick={() => setTipMode(t)} style={{
                  padding: '7px 12px', borderRadius: 'var(--radius)',
                  border: `1px solid ${tipMode === t ? 'var(--brand)' : 'var(--border)'}`,
                  background: tipMode === t ? 'var(--brand-dim)' : 'transparent',
                  color: tipMode === t ? 'var(--brand)' : 'var(--text-2)',
                  fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}>
                  {t}%
                </button>
              ))}
              <button onClick={() => setTipMode('custom')} style={{
                padding: '7px 12px', borderRadius: 'var(--radius)',
                border: `1px solid ${tipMode === 'custom' ? 'var(--brand)' : 'var(--border)'}`,
                background: tipMode === 'custom' ? 'var(--brand-dim)' : 'transparent',
                color: tipMode === 'custom' ? 'var(--brand)' : 'var(--text-2)',
                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                transition: 'all 150ms ease',
              }}>
                Custom
              </button>
            </div>
            {tipMode === 'custom' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="number"
                  placeholder="e.g. 12"
                  value={customTip}
                  onChange={e => setCustomTip(e.target.value)}
                  style={{ ...inputStyle, width: '100px' }}
                  min="0" max="100"
                />
                <span style={{ color: 'var(--text-2)', fontSize: '14px' }}>%</span>
              </div>
            )}
          </div>

          {/* People */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '16px',
            display: 'flex', flexDirection: 'column', gap: '10px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                People ({people.length})
              </div>
              <button onClick={addPerson} style={{
                display: 'flex', alignItems: 'center', gap: '4px',
                padding: '5px 10px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text-2)', fontSize: '12px', cursor: 'pointer', fontWeight: 500,
              }}>
                <Plus size={12} /> Add person
              </button>
            </div>

            {people.map((person) => (
              <div key={person.id} style={{
                display: 'flex', flexDirection: 'column', gap: '6px',
                padding: '10px', background: 'var(--surface-2)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              }}>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <input
                    value={person.name}
                    onChange={e => updatePerson(person.id, 'name', e.target.value)}
                    style={{ ...inputStyle, flex: 1, fontSize: '13px', fontWeight: 600 }}
                    placeholder="Name"
                  />
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {['equal', 'custom'].map(m => (
                      <button key={m} onClick={() => updatePerson(person.id, 'mode', m)} style={{
                        padding: '5px 8px', borderRadius: 'var(--radius)',
                        border: `1px solid ${person.mode === m ? 'var(--brand)' : 'var(--border)'}`,
                        background: person.mode === m ? 'var(--brand-dim)' : 'transparent',
                        color: person.mode === m ? 'var(--brand)' : 'var(--text-3)',
                        fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                        transition: 'all 150ms ease',
                      }}>
                        {m === 'equal' ? 'Equal' : 'Custom'}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => removePerson(person.id)} style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text-3)', padding: '4px', display: 'flex',
                  }}>
                    <Trash2 size={13} />
                  </button>
                </div>
                {person.mode === 'custom' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ color: 'var(--text-3)', fontSize: '13px' }}>{currency}</span>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={person.custom}
                      onChange={e => updatePerson(person.id, 'custom', e.target.value)}
                      style={{ ...inputStyle, width: '120px', fontFamily: 'var(--font-mono)' }}
                      min="0"
                    />
                    <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>custom share</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Paid by */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '16px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>
              Paid by
            </div>
            <select
              value={paidById}
              onChange={e => setPaidById(e.target.value)}
              style={{ ...inputStyle, width: '100%', cursor: 'pointer' }}
            >
              <option value="">-- Select who paid --</option>
              {people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          <button onClick={saveSplit} style={{
            padding: '12px', borderRadius: 'var(--radius-lg)',
            background: 'var(--brand)', border: 'none',
            color: '#fff', fontSize: '14px', fontWeight: 700,
            cursor: 'pointer', display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: '8px',
          }}>
            <Clock size={15} /> Save to History
          </button>
        </div>

        {/* RIGHT: Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Summary */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '16px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
              Summary
            </div>
            {[
              { label: 'Bill amount', value: fmt(bill) },
              { label: `Tip (${tipPct}%)`, value: fmt(tipAmount) },
              { label: 'Total', value: fmt(total), bold: true },
            ].map(row => (
              <div key={row.label} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 12px', marginBottom: '6px',
                background: row.bold ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `1px solid ${row.bold ? 'rgba(46,126,239,0.3)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)',
              }}>
                <span style={{ fontSize: '13px', color: 'var(--text-2)' }}>{row.label}</span>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: row.bold ? '20px' : '15px',
                  fontWeight: row.bold ? 700 : 500,
                  color: row.bold ? 'var(--brand)' : 'var(--text)',
                }}>
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          {/* Per-person breakdown */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
              <Users size={13} color="var(--brand)" />
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Each Person's Share
              </span>
            </div>
            {enriched.map(p => (
              <div key={p.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 12px', marginBottom: '6px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
              }}>
                <div>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>{p.name}</span>
                  <span style={{ marginLeft: '8px', fontSize: '11px', color: 'var(--text-3)', background: 'var(--surface)', padding: '1px 6px', borderRadius: '20px', border: '1px solid var(--border)' }}>
                    {p.mode === 'equal' ? 'equal' : 'custom'}
                  </span>
                </div>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: '18px',
                  fontWeight: 700, color: 'var(--text)',
                }}>
                  {fmt(p._share)}
                </span>
              </div>
            ))}
          </div>

          {/* Debts */}
          {debts.length > 0 && (
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '16px',
            }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
                Who Owes Who
              </div>
              {debts.map((d, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '10px 12px', marginBottom: '6px',
                  background: 'var(--brand-dim)', border: '1px solid rgba(46,126,239,0.2)',
                  borderRadius: 'var(--radius)',
                }}>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>{d.from}</span>
                  <ArrowRight size={14} color="var(--brand)" />
                  <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>{d.to}</span>
                  <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: 'var(--brand)' }}>
                    {fmt(d.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '16px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                <Clock size={13} color="var(--text-3)" />
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Recent Splits
                </span>
              </div>
              {history.map(h => (
                <div key={h.id} style={{
                  padding: '10px 12px', marginBottom: '6px',
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{h.date}</span>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{h.total}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {h.people.map(p => (
                      <span key={p.name} style={{ fontSize: '11px', color: 'var(--text-2)', background: 'var(--surface)', padding: '2px 8px', borderRadius: '20px', border: '1px solid var(--border)' }}>
                        {p.name}: {p.share}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ToolWrapper>
  )
}
