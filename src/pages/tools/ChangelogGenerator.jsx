import React, { useState, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Copy, Check, Download, Play, FileText, AlertCircle } from 'lucide-react'

const SECTION_DEFS = [
  { key: 'feat',     label: 'Features',       types: ['feat'] },
  { key: 'fix',      label: 'Bug Fixes',      types: ['fix'] },
  { key: 'perf',     label: 'Performance',    types: ['perf'] },
  { key: 'docs',     label: 'Documentation',  types: ['docs'] },
  { key: 'refactor', label: 'Improvements',   types: ['refactor', 'style', 'chore'] },
  { key: 'test',     label: 'Tests',          types: ['test'] },
  { key: 'other',    label: 'Other',          types: [] },
]

// Parse a single git log --oneline line
// Formats: "abc1234 feat(scope): message" or "abc1234 feat: message" or "abc1234 random message"
function parseLine(raw) {
  const trimmed = raw.trim()
  if (!trimmed) return null

  // hash is first token
  const spaceIdx = trimmed.indexOf(' ')
  if (spaceIdx === -1) return null

  const hash = trimmed.slice(0, spaceIdx)
  const rest = trimmed.slice(spaceIdx + 1).trim()

  // Conventional commit pattern
  const ccMatch = rest.match(/^(\w+)(\(([^)]+)\))?(!)?:\s*(.+)$/)
  if (ccMatch) {
    return {
      hash,
      type: ccMatch[1].toLowerCase(),
      scope: ccMatch[3] || null,
      breaking: ccMatch[4] === '!',
      message: ccMatch[5].trim(),
      raw: rest,
    }
  }

  return { hash, type: 'other', scope: null, breaking: false, message: rest, raw: rest }
}

function groupCommits(commits) {
  const groups = {}
  SECTION_DEFS.forEach((s) => { groups[s.key] = [] })

  commits.forEach((c) => {
    let placed = false
    for (const sec of SECTION_DEFS) {
      if (sec.types.includes(c.type)) {
        groups[sec.key].push(c)
        placed = true
        break
      }
    }
    if (!placed) groups.other.push(c)
  })

  return groups
}

function buildChangelog(groups, version, date) {
  const lines = []
  lines.push(`# Changelog`)
  lines.push(``)
  lines.push(`## [${version || 'Unreleased'}] - ${date || new Date().toISOString().slice(0, 10)}`)
  lines.push(``)

  SECTION_DEFS.forEach((sec) => {
    const items = groups[sec.key]
    if (!items || items.length === 0) return
    lines.push(`### ${sec.label}`)
    lines.push(``)
    items.forEach((c) => {
      const scopePart = c.scope ? ` **${c.scope}:**` : ''
      const breaking = c.breaking ? ' *(BREAKING)*' : ''
      lines.push(`- ${c.message}${scopePart}${breaking} (\`${c.hash}\`)`)
    })
    lines.push(``)
  })

  return lines.join('\n').trim()
}

export default function ChangelogGenerator() {
  const [gitLog, setGitLog] = useState('')
  const [version, setVersion] = useState('1.0.0')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [changelog, setChangelog] = useState('')
  const [parsed, setParsed] = useState([])
  const [groups, setGroups] = useState(null)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const handleParse = useCallback(() => {
    setError('')
    const lines = gitLog.split('\n').map((l) => l.trim()).filter(Boolean)
    if (lines.length === 0) {
      setError('Please paste your git log output first.')
      return
    }

    const commits = lines.map(parseLine).filter(Boolean)
    if (commits.length === 0) {
      setError('Could not parse any commits. Make sure you paste output from `git log --oneline`.')
      return
    }

    const g = groupCommits(commits)
    const md = buildChangelog(g, version, date)
    setParsed(commits)
    setGroups(g)
    setChangelog(md)
  }, [gitLog, version, date])

  const handleCopy = useCallback(() => {
    if (!changelog) return
    navigator.clipboard.writeText(changelog).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }, [changelog])

  const handleDownload = useCallback(() => {
    if (!changelog) return
    const blob = new Blob([changelog], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'CHANGELOG.md'
    a.click()
    URL.revokeObjectURL(url)
  }, [changelog])

  const label = (text) => (
    <label style={{
      fontSize: '13px', fontWeight: 500, color: 'var(--text-2)',
      display: 'block', marginBottom: '8px',
    }}>
      {text}
    </label>
  )

  const SECTION_COLORS = {
    feat: '#22c55e', fix: '#ef4444', perf: '#f97316',
    docs: '#3b82f6', refactor: '#a855f7', test: '#06b6d4', other: '#6b7280',
  }

  return (
    <ToolWrapper slug="changelog-generator" name="Changelog Generator" description="Paste your git log output and get a formatted CHANGELOG.md grouped by commit type.">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '760px' }}>

        {/* Git log input */}
        <div>
          {label('Paste git log --oneline output')}
          <div style={{
            fontSize: '12px', color: 'var(--text-3)', marginBottom: '8px',
            fontFamily: 'var(--font-mono)',
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '8px 12px', display: 'inline-block',
          }}>
            $ git log --oneline
          </div>
          <textarea
            value={gitLog}
            onChange={(e) => setGitLog(e.target.value)}
            placeholder={`abc1234 feat(auth): add Google OAuth login\ndef5678 fix: resolve redirect loop on logout\n9ab1234 docs: update README with setup guide\n1bc4567 perf: lazy-load dashboard charts`}
            rows={8}
            style={{
              width: '100%', boxSizing: 'border-box',
              padding: '12px 14px',
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', color: 'var(--text)',
              fontSize: '13px', lineHeight: '1.7', resize: 'vertical',
              outline: 'none', fontFamily: 'var(--font-mono)',
            }}
          />
        </div>

        {/* Version + date row */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: '140px' }}>
            {label('Version')}
            <input
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder='1.2.0'
              style={{
                width: '100%', boxSizing: 'border-box',
                padding: '9px 12px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', color: 'var(--text)',
                fontSize: '14px', outline: 'none', fontFamily: 'inherit',
              }}
            />
          </div>
          <div style={{ flex: 1, minWidth: '160px' }}>
            {label('Release date')}
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{
                width: '100%', boxSizing: 'border-box',
                padding: '9px 12px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', color: 'var(--text)',
                fontSize: '14px', outline: 'none', fontFamily: 'inherit',
                colorScheme: 'dark',
              }}
            />
          </div>
          <div>
            <button
              onClick={handleParse}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '9px 20px',
                background: 'var(--brand)', border: 'none',
                borderRadius: 'var(--radius)',
                color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                transition: 'opacity 150ms ease',
                marginBottom: '0px',
              }}
            >
              <Play size={15} />
              Parse &amp; Generate
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '10px 14px',
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 'var(--radius)', color: '#ef4444', fontSize: '13px',
          }}>
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {/* Stats row */}
        {groups && parsed.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {SECTION_DEFS.map((sec) => {
              const count = groups[sec.key]?.length || 0
              if (count === 0) return null
              const color = SECTION_COLORS[sec.key]
              return (
                <div key={sec.key} style={{
                  padding: '5px 12px',
                  background: `${color}15`,
                  border: `1px solid ${color}40`,
                  borderRadius: 'var(--radius)',
                  fontSize: '12px', fontWeight: 600, color,
                  display: 'flex', alignItems: 'center', gap: '5px',
                }}>
                  <span style={{
                    background: color, color: '#fff',
                    borderRadius: '50%', width: '18px', height: '18px',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '10px', fontWeight: 700,
                  }}>{count}</span>
                  {sec.label}
                </div>
              )
            })}
            <div style={{
              padding: '5px 12px',
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              fontSize: '12px', fontWeight: 500, color: 'var(--text-2)',
            }}>
              {parsed.length} commits total
            </div>
          </div>
        )}

        {/* Output */}
        {changelog && (
          <div>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: '10px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-2)', fontSize: '13px', fontWeight: 500 }}>
                <FileText size={14} />
                CHANGELOG.md
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={handleCopy}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '7px 14px',
                    background: copied ? 'rgba(34,197,94,0.12)' : 'var(--surface-2)',
                    border: `1px solid ${copied ? 'rgba(34,197,94,0.4)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)',
                    color: copied ? '#22c55e' : 'var(--text-2)',
                    fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                    transition: 'all 150ms ease',
                  }}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Copied!' : 'Copy Markdown'}
                </button>
                <button
                  onClick={handleDownload}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '7px 14px',
                    background: 'var(--brand)', border: 'none',
                    borderRadius: 'var(--radius)',
                    color: '#fff', fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                    transition: 'opacity 150ms ease',
                  }}
                >
                  <Download size={13} />
                  Download .md
                </button>
              </div>
            </div>
            <div style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '16px 18px', maxHeight: '420px', overflowY: 'auto',
            }}>
              <pre style={{
                margin: 0, fontFamily: 'var(--font-mono)', fontSize: '12.5px',
                color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: '1.8',
              }}>
                {changelog}
              </pre>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  )
}
