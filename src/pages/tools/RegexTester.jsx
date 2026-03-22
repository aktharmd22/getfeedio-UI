import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { AlertCircle } from 'lucide-react'

const FLAGS = ['g', 'i', 'm', 's', 'u']

export default function RegexTester() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('regex-tester')
  const [pattern, setPattern] = useState('')
  const [testStr, setTestStr] = useState('')
  const [flags, setFlags] = useState(['g'])

  const toggleFlag = (f) => setFlags((prev) => prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f])

  const result = useMemo(() => {
    if (!pattern) return null
    try {
      const flagStr = flags.join('')
      const regex = new RegExp(pattern, flagStr)
      const matches = []
      if (flagStr.includes('g')) {
        let m
        while ((m = regex.exec(testStr)) !== null) {
          matches.push({ index: m.index, match: m[0], groups: m.slice(1) })
          if (!flagStr.includes('g')) break
        }
      } else {
        const m = regex.exec(testStr)
        if (m) matches.push({ index: m.index, match: m[0], groups: m.slice(1) })
      }
      return { matches, error: null }
    } catch (e) {
      return { matches: [], error: e.message }
    }
  }, [pattern, testStr, flags])

  const handleChange = async () => {
    if (pattern) await recordUsage()
  }

  // Highlight matches in test string
  const highlighted = useMemo(() => {
    if (!result?.matches?.length || !testStr) return [{ text: testStr, match: false }]
    const segments = []
    let last = 0
    for (const m of result.matches) {
      if (m.index > last) segments.push({ text: testStr.slice(last, m.index), match: false })
      segments.push({ text: m.match, match: true })
      last = m.index + m.match.length
    }
    if (last < testStr.length) segments.push({ text: testStr.slice(last), match: false })
    return segments
  }, [result, testStr])

  return (
    <ToolWrapper slug="regex-tester">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Regex input */}
        <div>
          <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>
            Regular Expression
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              display: 'flex', flex: 1, alignItems: 'center',
              border: `1px solid ${result?.error ? 'rgba(239,68,68,0.5)' : 'var(--border)'}`,
              borderRadius: 'var(--radius)', background: 'var(--surface-2)', overflow: 'hidden',
            }}>
              <span style={{ padding: '10px 12px', color: 'var(--text-3)', fontSize: '18px', fontFamily: 'var(--font-mono)' }}>/</span>
              <input
                value={pattern}
                onChange={(e) => { setPattern(e.target.value); handleChange() }}
                placeholder="pattern"
                style={{
                  flex: 1, padding: '10px 0', background: 'transparent',
                  border: 'none', color: 'var(--text)', fontSize: '15px',
                  fontFamily: 'var(--font-mono)', outline: 'none',
                }}
              />
              <span style={{ padding: '10px 12px', color: 'var(--text-3)', fontSize: '18px', fontFamily: 'var(--font-mono)' }}>/{flags.join('')}</span>
            </div>

            {/* Flags */}
            <div style={{ display: 'flex', gap: '4px' }}>
              {FLAGS.map((f) => (
                <button key={f} onClick={() => toggleFlag(f)} title={flagDesc(f)} style={{
                  width: '32px', height: '40px', borderRadius: 'var(--radius)',
                  border: `1px solid ${flags.includes(f) ? 'var(--brand)' : 'var(--border)'}`,
                  background: flags.includes(f) ? 'var(--brand-dim)' : 'transparent',
                  color: flags.includes(f) ? 'var(--brand)' : 'var(--text-3)',
                  fontSize: '13px', fontFamily: 'var(--font-mono)', fontWeight: 700,
                  cursor: 'pointer', transition: 'all 150ms ease',
                }}>{f}</button>
              ))}
            </div>
          </div>
          {result?.error && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '12px', color: '#ef4444' }}>
              <AlertCircle size={12} /> {result.error}
            </div>
          )}
        </div>

        {/* Test string with highlighted matches */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>Test String</label>
            {result?.matches?.length > 0 && (
              <span style={{
                fontSize: '12px', fontWeight: 600, padding: '2px 10px',
                borderRadius: '12px', background: 'var(--brand-dim)', color: 'var(--brand)',
              }}>
                {result.matches.length} match{result.matches.length !== 1 ? 'es' : ''}
              </span>
            )}
          </div>
          <textarea
            value={testStr}
            onChange={(e) => { setTestStr(e.target.value); handleChange() }}
            placeholder="Enter test string here…"
            style={{
              width: '100%', height: '140px', resize: 'vertical',
              padding: '12px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'var(--surface-2)',
              color: 'var(--text)', fontSize: '14px', fontFamily: 'var(--font-mono)',
              outline: 'none', lineHeight: 1.6,
            }}
          />
          {/* Highlighted preview */}
          {result?.matches?.length > 0 && testStr && (
            <div style={{
              marginTop: '8px', padding: '12px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'var(--surface-2)',
              fontSize: '14px', fontFamily: 'var(--font-mono)', lineHeight: 1.7,
              wordBreak: 'break-all',
            }}>
              {highlighted.map((seg, i) => (
                <span key={i} style={seg.match ? {
                  background: 'rgba(255,200,0,0.3)', color: 'var(--text)',
                  borderRadius: '2px', padding: '1px 2px',
                  outline: '1px solid rgba(255,200,0,0.6)',
                } : {}}>
                  {seg.text}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Match details */}
        {result?.matches?.length > 0 && (
          <div>
            <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '8px' }}>
              Matches
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '240px', overflowY: 'auto' }}>
              {result.matches.map((m, i) => (
                <div key={i} style={{
                  display: 'flex', gap: '12px', padding: '8px 12px',
                  borderRadius: 'var(--radius)',
                  background: i % 2 === 0 ? 'var(--surface-2)' : 'transparent',
                  alignItems: 'flex-start',
                }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-3)', minWidth: '50px', paddingTop: '1px' }}>
                    Match {i + 1}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--brand)', fontWeight: 600, flex: 1 }}>
                    "{m.match}"
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>@{m.index}</span>
                  {m.groups.length > 0 && (
                    <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>
                      Groups: {m.groups.map((g, gi) => `$${gi + 1}="${g}"`).join(', ')}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}

function flagDesc(f) {
  const d = { g: 'global — find all matches', i: 'case insensitive', m: 'multiline', s: 'dotAll — . matches newlines', u: 'unicode' }
  return d[f] || f
}
