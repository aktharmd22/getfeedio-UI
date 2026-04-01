import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useToolUsage } from '@/hooks/useToolUsage'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer,
} from 'recharts'
import { Plus, Trash2, Trophy, ChevronRight, Lightbulb } from 'lucide-react'

const OPTION_COLORS = [
  'var(--brand)',
  '#22c55e',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
]

const OPTION_COLORS_HEX = [
  '#2e7eef',
  '#22c55e',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
]

const STEPS = ['Question', 'Options', 'Criteria', 'Ratings', 'Results']

function StepIndicator({ current, total }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: '24px' }}>
      {STEPS.map((step, i) => {
        const done = i < current
        const active = i === current
        return (
          <React.Fragment key={step}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '13px', fontWeight: 700,
                background: done ? 'var(--brand)' : active ? 'var(--brand-dim)' : 'var(--surface-2)',
                border: `2px solid ${done || active ? 'var(--brand)' : 'var(--border)'}`,
                color: done ? '#fff' : active ? 'var(--brand)' : 'var(--text-3)',
                transition: 'all 200ms ease',
              }}>
                {done ? '✓' : i + 1}
              </div>
              <span style={{
                fontSize: '10px', fontWeight: 500,
                color: active ? 'var(--brand)' : 'var(--text-3)',
                whiteSpace: 'nowrap',
              }}>{step}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{
                flex: 1, height: '2px', margin: '0 4px',
                background: done ? 'var(--brand)' : 'var(--border)',
                marginBottom: '18px',
                transition: 'background 200ms ease',
              }} />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

function NavButtons({ step, setStep, canNext, isLast }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
      <button
        onClick={() => setStep(s => s - 1)}
        disabled={step === 0}
        style={{
          padding: '9px 20px', borderRadius: 'var(--radius)',
          border: '1px solid var(--border)',
          background: 'transparent',
          color: step === 0 ? 'var(--text-3)' : 'var(--text-2)',
          fontSize: '13px', fontWeight: 500, cursor: step === 0 ? 'not-allowed' : 'pointer',
        }}
      >
        Back
      </button>
      {!isLast && (
        <button
          onClick={() => setStep(s => s + 1)}
          disabled={!canNext}
          style={{
            padding: '9px 20px', borderRadius: 'var(--radius)',
            border: '1px solid var(--brand)',
            background: canNext ? 'var(--brand)' : 'var(--surface-2)',
            color: canNext ? '#fff' : 'var(--text-3)',
            fontSize: '13px', fontWeight: 600, cursor: canNext ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', gap: '6px',
          }}
        >
          Next <ChevronRight size={14} />
        </button>
      )}
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: '12px',
    }}>
      <div style={{ color: 'var(--text-2)', marginBottom: '4px', fontWeight: 600 }}>{label}</div>
      <div style={{ color: payload[0].fill }}>Score: <strong>{payload[0].value.toFixed(1)}</strong></div>
    </div>
  )
}

export default function DecisionMaker() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('decision-maker')

  const [step, setStep] = useState(0)
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', ''])
  const [criteria, setCriteria] = useState([{ name: '', weight: 5 }])
  const [ratings, setRatings] = useState({}) // { optionIdx_criteriaIdx: 1-10 }

  // Step 2: Options
  const addOption = () => {
    if (options.length < 6) setOptions([...options, ''])
  }
  const removeOption = (i) => {
    if (options.length <= 2) return
    const next = options.filter((_, idx) => idx !== i)
    setOptions(next)
  }
  const setOption = (i, v) => {
    const next = [...options]
    next[i] = v
    setOptions(next)
  }

  // Step 3: Criteria
  const addCriterion = () => {
    if (criteria.length < 8) setCriteria([...criteria, { name: '', weight: 5 }])
  }
  const removeCriterion = (i) => {
    if (criteria.length <= 1) return
    setCriteria(criteria.filter((_, idx) => idx !== i))
  }
  const setCriterionName = (i, v) => {
    const next = [...criteria]
    next[i] = { ...next[i], name: v }
    setCriteria(next)
  }
  const setCriterionWeight = (i, v) => {
    const next = [...criteria]
    next[i] = { ...next[i], weight: Number(v) }
    setCriteria(next)
  }

  // Step 4: Ratings
  const setRating = (optIdx, criIdx, v) => {
    setRatings(prev => ({ ...prev, [`${optIdx}_${criIdx}`]: Number(v) }))
  }
  const getRating = (optIdx, criIdx) => ratings[`${optIdx}_${criIdx}`] || 5

  // Results
  const results = useMemo(() => {
    recordUsage()
    const validOptions = options.filter(o => o.trim())
    const validCriteria = criteria.filter(c => c.name.trim())
    if (!validOptions.length || !validCriteria.length) return []

    const totalWeight = validCriteria.reduce((s, c) => s + c.weight, 0)

    return validOptions.map((opt, oi) => {
      const score = validCriteria.reduce((sum, crit, ci) => {
        const r = getRating(oi, ci)
        return sum + (r * crit.weight)
      }, 0) / (totalWeight || 1)

      const breakdown = validCriteria.map((crit, ci) => ({
        criterion: crit.name,
        weight: crit.weight,
        rating: getRating(oi, ci),
        contribution: (getRating(oi, ci) * crit.weight) / (totalWeight || 1),
      }))

      return { option: opt, score, breakdown }
    }).sort((a, b) => b.score - a.score)
  }, [options, criteria, ratings, step])

  const validOptions = options.filter(o => o.trim())
  const validCriteria = criteria.filter(c => c.name.trim())

  const canNext0 = question.trim().length > 3
  const canNext1 = validOptions.length >= 2
  const canNext2 = validCriteria.length >= 1
  const canNext3 = true

  const canNextMap = [canNext0, canNext1, canNext2, canNext3]

  return (
    <ToolWrapper slug="decision-maker" name="Decision Maker" description="Make better decisions using a weighted criteria matrix. Score options and get a data-driven winner.">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
        <StepIndicator current={step} />

        {/* Step 0: Question */}
        {step === 0 && (
          <div>
            <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 700, color: 'var(--text)' }}>
              What decision are you trying to make?
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--text-3)' }}>
              Be specific. A well-framed question leads to better analysis.
            </p>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Which city should I move to for my new job?"
              rows={3}
              style={{
                width: '100%', boxSizing: 'border-box',
                padding: '12px', fontSize: '14px', lineHeight: '1.6',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', color: 'var(--text)',
                resize: 'vertical', outline: 'none',
              }}
            />
            <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-3)', fontSize: '12px' }}>
              <Lightbulb size={13} />
              <span>Try framing it as "Which [X] should I choose?"</span>
            </div>
            <NavButtons step={step} setStep={setStep} canNext={canNext0} />
          </div>
        )}

        {/* Step 1: Options */}
        {step === 1 && (
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 700, color: 'var(--text)' }}>
              Add your options
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--text-3)' }}>
              Add 2–6 choices you're deciding between.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {options.map((opt, i) => (
                <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <div style={{
                    width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0,
                    background: OPTION_COLORS_HEX[i] || 'var(--border)',
                  }} />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => setOption(i, e.target.value)}
                    placeholder={`Option ${i + 1}`}
                    style={{
                      flex: 1, padding: '9px 12px', fontSize: '14px',
                      background: 'var(--surface-2)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)', color: 'var(--text)', outline: 'none',
                    }}
                  />
                  <button
                    onClick={() => removeOption(i)}
                    disabled={options.length <= 2}
                    style={{
                      padding: '8px', borderRadius: 'var(--radius)',
                      border: '1px solid var(--border)', background: 'transparent',
                      color: options.length <= 2 ? 'var(--text-3)' : '#ef4444',
                      cursor: options.length <= 2 ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center',
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            {options.length < 6 && (
              <button onClick={addOption} style={{
                marginTop: '10px', padding: '8px 14px', borderRadius: 'var(--radius)',
                border: '1px dashed var(--border)', background: 'transparent',
                color: 'var(--text-2)', fontSize: '13px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '6px',
              }}>
                <Plus size={14} /> Add Option
              </button>
            )}
            <NavButtons step={step} setStep={setStep} canNext={canNext1} />
          </div>
        )}

        {/* Step 2: Criteria */}
        {step === 2 && (
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 700, color: 'var(--text)' }}>
              Define your criteria
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--text-3)' }}>
              What factors matter? Set a weight (1 = low, 10 = critical) for each.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {criteria.map((c, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '1fr auto auto',
                  gap: '10px', alignItems: 'center',
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '12px',
                }}>
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => setCriterionName(i, e.target.value)}
                    placeholder={`e.g. Salary, Location, Culture...`}
                    style={{
                      padding: '7px 10px', fontSize: '14px',
                      background: 'var(--surface)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)', color: 'var(--text)', outline: 'none',
                    }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '140px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>Weight</span>
                      <span style={{
                        fontSize: '12px', fontWeight: 700, color: 'var(--brand)',
                        background: 'var(--brand-dim)', padding: '1px 6px', borderRadius: '4px',
                      }}>{c.weight}</span>
                    </div>
                    <input
                      type="range" min={1} max={10} value={c.weight}
                      onChange={(e) => setCriterionWeight(i, e.target.value)}
                      style={{ accentColor: 'var(--brand)', cursor: 'pointer', height: '4px' }}
                    />
                  </div>
                  <button
                    onClick={() => removeCriterion(i)}
                    disabled={criteria.length <= 1}
                    style={{
                      padding: '7px', borderRadius: 'var(--radius)',
                      border: '1px solid var(--border)', background: 'transparent',
                      color: criteria.length <= 1 ? 'var(--text-3)' : '#ef4444',
                      cursor: criteria.length <= 1 ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center',
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            {criteria.length < 8 && (
              <button onClick={addCriterion} style={{
                marginTop: '10px', padding: '8px 14px', borderRadius: 'var(--radius)',
                border: '1px dashed var(--border)', background: 'transparent',
                color: 'var(--text-2)', fontSize: '13px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '6px',
              }}>
                <Plus size={14} /> Add Criterion
              </button>
            )}
            <NavButtons step={step} setStep={setStep} canNext={canNext2} />
          </div>
        )}

        {/* Step 3: Ratings */}
        {step === 3 && (
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 700, color: 'var(--text)' }}>
              Rate each option
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--text-3)' }}>
              Score each option on every criterion from 1 (poor) to 10 (excellent).
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', minWidth: '400px' }}>
                <thead>
                  <tr>
                    <th style={{
                      padding: '10px 12px', textAlign: 'left',
                      color: 'var(--text-3)', fontWeight: 600, fontSize: '12px',
                      background: 'var(--surface-2)', border: '1px solid var(--border)',
                    }}>Criterion / Weight</th>
                    {validOptions.map((opt, oi) => (
                      <th key={oi} style={{
                        padding: '10px 12px', textAlign: 'center',
                        color: OPTION_COLORS_HEX[oi], fontWeight: 700, fontSize: '12px',
                        background: 'var(--surface-2)', border: '1px solid var(--border)',
                      }}>{opt || `Option ${oi + 1}`}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {validCriteria.map((crit, ci) => (
                    <tr key={ci}>
                      <td style={{
                        padding: '10px 12px', border: '1px solid var(--border)',
                        background: 'var(--surface)',
                      }}>
                        <div style={{ fontWeight: 600, color: 'var(--text)' }}>{crit.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '2px' }}>
                          Weight: {crit.weight}
                        </div>
                      </td>
                      {validOptions.map((_, oi) => (
                        <td key={oi} style={{
                          padding: '8px 12px', border: '1px solid var(--border)',
                          textAlign: 'center', background: 'var(--surface-2)',
                        }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                            <span style={{
                              fontSize: '16px', fontWeight: 800, color: OPTION_COLORS_HEX[oi],
                              fontFamily: 'var(--font-mono)',
                            }}>{getRating(oi, ci)}</span>
                            <input
                              type="range" min={1} max={10} value={getRating(oi, ci)}
                              onChange={(e) => setRating(oi, ci, e.target.value)}
                              style={{ accentColor: OPTION_COLORS_HEX[oi], cursor: 'pointer', width: '80px' }}
                            />
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <NavButtons step={step} setStep={setStep} canNext={canNext3} />
          </div>
        )}

        {/* Step 4: Results */}
        {step === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 700, color: 'var(--text)' }}>
                Results
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-3)' }}>
                "{question}"
              </p>
            </div>

            {/* Winner Banner */}
            {results.length > 0 && (
              <div style={{
                padding: '16px 20px',
                background: 'linear-gradient(135deg, var(--brand-dim) 0%, rgba(34,197,94,0.08) 100%)',
                border: '2px solid var(--brand)',
                borderRadius: 'var(--radius-lg)',
                display: 'flex', alignItems: 'center', gap: '12px',
              }}>
                <Trophy size={28} color="#f59e0b" />
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '2px' }}>Recommended Choice</div>
                  <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text)' }}>{results[0].option}</div>
                  <div style={{ fontSize: '13px', color: 'var(--brand)', fontWeight: 600 }}>
                    Score: {results[0].score.toFixed(2)} / 10
                  </div>
                </div>
              </div>
            )}

            {/* Bar Chart */}
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '20px',
            }}>
              <h4 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: 600, color: 'var(--text-2)' }}>
                Weighted Score Comparison
              </h4>
              <div style={{ height: '220px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={results} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="option" tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                    <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: 'var(--text-3)' }} width={28} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                      {results.map((entry, i) => (
                        <Cell
                          key={`cell-${i}`}
                          fill={OPTION_COLORS_HEX[options.indexOf(entry.option)] || OPTION_COLORS_HEX[i]}
                          opacity={i === 0 ? 1 : 0.65}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Ranked List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {results.map((r, i) => {
                const optIdx = options.indexOf(r.option)
                const color = OPTION_COLORS_HEX[optIdx >= 0 ? optIdx : i]
                const isWinner = i === 0
                return (
                  <div key={r.option} style={{
                    background: isWinner ? 'var(--brand-dim)' : 'var(--surface)',
                    border: `2px solid ${isWinner ? 'var(--brand)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-lg)', padding: '14px 16px',
                    display: 'flex', flexDirection: 'column', gap: '10px',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '28px', height: '28px', borderRadius: '50%',
                          background: isWinner ? '#f59e0b' : color,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '13px', fontWeight: 800, color: '#fff', flexShrink: 0,
                        }}>
                          {isWinner ? <Trophy size={14} color="#fff" /> : `#${i + 1}`}
                        </div>
                        <span style={{ fontSize: '15px', fontWeight: 700, color: isWinner ? 'var(--brand)' : 'var(--text)' }}>
                          {r.option}
                        </span>
                      </div>
                      <span style={{
                        fontSize: '20px', fontWeight: 800,
                        color: isWinner ? 'var(--brand)' : 'var(--text)',
                        fontFamily: 'var(--font-mono)',
                      }}>
                        {r.score.toFixed(2)}
                        <span style={{ fontSize: '12px', color: 'var(--text-3)', fontWeight: 400 }}>/10</span>
                      </span>
                    </div>
                    {/* Score bar */}
                    <div style={{ height: '6px', borderRadius: '3px', background: 'var(--border)', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: '3px',
                        background: isWinner ? 'var(--brand)' : color,
                        width: `${(r.score / 10) * 100}%`,
                        transition: 'width 600ms ease',
                      }} />
                    </div>
                    {/* Breakdown */}
                    <div style={{
                      display: 'flex', flexWrap: 'wrap', gap: '6px',
                    }}>
                      {r.breakdown.map((b) => (
                        <div key={b.criterion} style={{
                          fontSize: '11px', padding: '3px 8px',
                          background: 'var(--surface-2)', border: '1px solid var(--border)',
                          borderRadius: 'var(--radius)', color: 'var(--text-2)',
                          display: 'flex', gap: '4px', alignItems: 'center',
                        }}>
                          <span style={{ color: 'var(--text-3)' }}>{b.criterion}:</span>
                          <span style={{ fontWeight: 700, color: isWinner ? 'var(--brand)' : 'var(--text)' }}>{b.rating}/10</span>
                          <span style={{ color: 'var(--text-3)' }}>× w{b.weight}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Start Over */}
            <button
              onClick={() => {
                setStep(0)
                setQuestion('')
                setOptions(['', ''])
                setCriteria([{ name: '', weight: 5 }])
                setRatings({})
              }}
              style={{
                alignSelf: 'flex-start', padding: '9px 20px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'transparent',
                color: 'var(--text-2)', fontSize: '13px', cursor: 'pointer', fontWeight: 500,
              }}
            >
              Start Over
            </button>

            <NavButtons step={step} setStep={setStep} canNext={false} isLast />
          </div>
        )}
      </div>
      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
