import React, { useState, useEffect, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Copy, Check, GitCommit, Clock, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'

const COMMIT_TYPES = [
  { type: 'feat',     emoji: '✨', label: 'feat',     color: '#22c55e', desc: 'New feature' },
  { type: 'fix',      emoji: '🐛', label: 'fix',      color: '#ef4444', desc: 'Bug fix' },
  { type: 'docs',     emoji: '📚', label: 'docs',     color: '#3b82f6', desc: 'Documentation' },
  { type: 'style',    emoji: '💄', label: 'style',    color: '#a855f7', desc: 'Formatting' },
  { type: 'refactor', emoji: '♻️', label: 'refactor', color: '#f59e0b', desc: 'Refactor' },
  { type: 'test',     emoji: '🧪', label: 'test',     color: '#06b6d4', desc: 'Tests' },
  { type: 'chore',    emoji: '🔧', label: 'chore',    color: '#6b7280', desc: 'Chore' },
  { type: 'perf',     emoji: '⚡', label: 'perf',     color: '#f97316', desc: 'Performance' },
]

const HISTORY_KEY = 'gcg_history'

function buildCommitMessage(type, scope, breaking, issueRef, description) {
  if (!type || !description.trim()) return ''

  const scopePart = scope.trim() ? `(${scope.trim()})` : ''
  const breakingMark = breaking ? '!' : ''
  const header = `${type}${scopePart}${breakingMark}: ${description.trim()}`

  const sentences = description
    .trim()
    .replace(/[.!?]+$/, '')
    .split(/[.!?]+|,|;/)
    .map((s) => s.trim())
    .filter(Boolean)

  let body = ''
  if (sentences.length > 1) {
    body = '\n\n' + sentences.map((s) => `- ${s.charAt(0).toUpperCase() + s.slice(1)}`).join('\n')
  }

  const breakingFooter = breaking ? '\n\nBREAKING CHANGE: This commit introduces breaking changes.' : ''
  const issuePart = issueRef.trim() ? `\n\nCloses ${issueRef.trim()}` : ''

  return `${header}${body}${breakingFooter}${issuePart}`
}

export default function GitCommitGenerator() {
  const [description, setDescription] = useState('')
  const [commitType, setCommitType] = useState('feat')
  const [scope, setScope] = useState('')
  const [breaking, setBreaking] = useState(false)
  const [issueRef, setIssueRef] = useState('')
  const [copied, setCopied] = useState(false)
  const [history, setHistory] = useState([])

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
      setHistory(stored)
    } catch { setHistory([]) }
  }, [])

  const commitMessage = buildCommitMessage(commitType, scope, breaking, issueRef, description)

  const handleCopy = useCallback(() => {
    if (!commitMessage) return
    navigator.clipboard.writeText(commitMessage).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)

      const entry = {
        id: Date.now(),
        type: commitType,
        scope,
        breaking,
        issueRef,
        description,
        message: commitMessage,
        ts: new Date().toISOString(),
      }
      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 10)
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
        return next
      })
    })
  }, [commitMessage, commitType, scope, breaking, issueRef, description])

  const clearHistory = () => {
    setHistory([])
    localStorage.removeItem(HISTORY_KEY)
  }

  const loadFromHistory = (item) => {
    setDescription(item.description)
    setCommitType(item.type)
    setScope(item.scope || '')
    setBreaking(item.breaking || false)
    setIssueRef(item.issueRef || '')
  }

  const typeInfo = COMMIT_TYPES.find((t) => t.type === commitType)

  const label = (text) => (
    <label style={{
      fontSize: '13px', fontWeight: 500, color: 'var(--text-2)',
      display: 'block', marginBottom: '8px',
    }}>
      {text}
    </label>
  )

  return (
    <ToolWrapper slug="git-commit-generator" name="Git Commit Generator" description="Generate perfect conventional commit messages from your change description.">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '700px' }}>

        {/* Description */}
        <div>
          {label('What did you change?')}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Added OAuth login with Google, fixed redirect loop on logout, updated env config"
            rows={4}
            style={{
              width: '100%', boxSizing: 'border-box',
              padding: '12px 14px',
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', color: 'var(--text)',
              fontSize: '14px', lineHeight: '1.6', resize: 'vertical',
              outline: 'none', fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Commit type */}
        <div>
          {label('Commit type')}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {COMMIT_TYPES.map((t) => {
              const active = commitType === t.type
              return (
                <button
                  key={t.type}
                  onClick={() => setCommitType(t.type)}
                  title={t.desc}
                  style={{
                    padding: '7px 14px', borderRadius: 'var(--radius)',
                    border: `1px solid ${active ? t.color : 'var(--border)'}`,
                    background: active ? `${t.color}18` : 'transparent',
                    color: active ? t.color : 'var(--text-2)',
                    fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                    transition: 'all 150ms ease', display: 'flex', alignItems: 'center', gap: '5px',
                  }}
                >
                  <span>{t.emoji}</span>
                  <span>{t.label}</span>
                </button>
              )
            })}
          </div>
          {typeInfo && (
            <p style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '6px' }}>
              {typeInfo.desc} — use <code style={{ fontFamily: 'var(--font-mono)', color: typeInfo.color }}>{typeInfo.type}</code> for {typeInfo.desc.toLowerCase()} changes.
            </p>
          )}
        </div>

        {/* Scope + Issue ref row */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '160px' }}>
            {label('Scope (optional)')}
            <input
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              placeholder='e.g. auth, api, ui'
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
            {label('Issue reference (optional)')}
            <input
              value={issueRef}
              onChange={(e) => setIssueRef(e.target.value)}
              placeholder='e.g. #123, GH-456'
              style={{
                width: '100%', boxSizing: 'border-box',
                padding: '9px 12px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', color: 'var(--text)',
                fontSize: '14px', outline: 'none', fontFamily: 'inherit',
              }}
            />
          </div>
        </div>

        {/* Breaking change toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => setBreaking((b) => !b)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: breaking ? '#ef4444' : 'var(--text-3)',
              display: 'flex', alignItems: 'center', gap: '8px', padding: 0,
              fontSize: '14px', fontWeight: 500,
            }}
          >
            {breaking
              ? <ToggleRight size={24} style={{ color: '#ef4444' }} />
              : <ToggleLeft size={24} />
            }
            <span style={{ color: breaking ? '#ef4444' : 'var(--text-2)' }}>
              Breaking change {breaking ? '(ON)' : '(OFF)'}
            </span>
          </button>
          {breaking && (
            <span style={{
              fontSize: '12px', padding: '2px 8px',
              background: 'rgba(239,68,68,0.12)', color: '#ef4444',
              borderRadius: 'var(--radius)', border: '1px solid rgba(239,68,68,0.3)',
              fontWeight: 600,
            }}>
              BREAKING CHANGE
            </span>
          )}
        </div>

        {/* Output */}
        <div>
          {label('Generated commit message')}
          <div style={{
            position: 'relative',
            background: 'var(--surface-2)',
            border: `1px solid ${commitMessage ? 'var(--brand)' : 'var(--border)'}`,
            borderRadius: 'var(--radius)',
            padding: '14px 16px',
            minHeight: '100px',
          }}>
            {commitMessage ? (
              <pre style={{
                margin: 0, fontFamily: 'var(--font-mono)', fontSize: '13px',
                color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: '1.7',
              }}>
                {commitMessage}
              </pre>
            ) : (
              <span style={{ color: 'var(--text-3)', fontSize: '13px', fontStyle: 'italic' }}>
                Fill in the fields above to generate a commit message…
              </span>
            )}
          </div>
          {commitMessage && (
            <button
              onClick={handleCopy}
              style={{
                marginTop: '10px', display: 'flex', alignItems: 'center', gap: '7px',
                padding: '9px 18px',
                background: copied ? 'rgba(34,197,94,0.15)' : 'var(--brand)',
                border: `1px solid ${copied ? 'rgba(34,197,94,0.4)' : 'transparent'}`,
                borderRadius: 'var(--radius)',
                color: copied ? '#22c55e' : '#fff',
                fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                transition: 'all 150ms ease',
              }}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied!' : 'Copy commit message'}
            </button>
          )}
        </div>

        {/* History */}
        {history.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', color: 'var(--text-2)', fontSize: '13px', fontWeight: 500 }}>
                <Clock size={14} />
                Recent commits
              </div>
              <button
                onClick={clearHistory}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: '4px',
                  fontSize: '12px', padding: '2px 6px',
                }}
              >
                <Trash2 size={12} /> Clear history
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {history.map((item) => {
                const t = COMMIT_TYPES.find((x) => x.type === item.type)
                return (
                  <button
                    key={item.id}
                    onClick={() => loadFromHistory(item)}
                    style={{
                      textAlign: 'left', padding: '10px 12px',
                      background: 'var(--surface-2)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)', cursor: 'pointer',
                      transition: 'border-color 150ms ease',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--brand)'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                      <span style={{
                        fontSize: '11px', padding: '1px 7px',
                        background: t ? `${t.color}18` : 'var(--surface)',
                        color: t ? t.color : 'var(--text-2)',
                        borderRadius: '4px', fontWeight: 700, border: `1px solid ${t ? t.color + '40' : 'var(--border)'}`,
                      }}>
                        {item.type}
                      </span>
                      {item.breaking && (
                        <span style={{
                          fontSize: '10px', padding: '1px 6px',
                          background: 'rgba(239,68,68,0.12)', color: '#ef4444',
                          borderRadius: '4px', fontWeight: 700,
                        }}>
                          BREAKING
                        </span>
                      )}
                      <span style={{ fontSize: '11px', color: 'var(--text-3)', marginLeft: 'auto' }}>
                        {new Date(item.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div style={{
                      fontSize: '12px', color: 'var(--text)', fontFamily: 'var(--font-mono)',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {item.message.split('\n')[0]}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  )
}
