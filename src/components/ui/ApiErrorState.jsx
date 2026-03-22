import React from 'react'

const MESSAGES = {
  network:    { title: 'Connection error',     sub: 'Check your internet connection and try again.' },
  rate_limit: { title: 'Too many requests',    sub: 'This API has a rate limit. Wait a moment and try again.' },
  not_found:  { title: 'Not found',            sub: 'No results found for your search.' },
  default:    { title: 'Something went wrong', sub: 'Please try again in a moment.' },
}

export default function ApiErrorState({ type = 'default', onRetry }) {
  const msg = MESSAGES[type] || MESSAGES.default
  return (
    <div style={{
      textAlign: 'center', padding: '32px 16px',
      background: 'var(--surface-2)', borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border)',
    }}>
      <div style={{ fontSize: '28px', marginBottom: '10px' }}>⚠️</div>
      <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
        {msg.title}
      </div>
      <div style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '20px' }}>
        {msg.sub}
      </div>
      {onRetry && (
        <button onClick={onRetry} style={{
          background: 'var(--brand)', color: '#fff', border: 'none',
          borderRadius: 'var(--radius)', padding: '8px 20px',
          fontSize: '13px', fontWeight: 500, cursor: 'pointer',
        }}>
          Try again
        </button>
      )}
    </div>
  )
}
