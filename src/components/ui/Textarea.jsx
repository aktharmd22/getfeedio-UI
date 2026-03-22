import React, { useState } from 'react'

export function Textarea({
  label,
  error,
  helper,
  placeholder,
  value,
  onChange,
  rows = 6,
  disabled,
  mono = false,
  style = {},
  ...props
}) {
  const [focused, setFocused] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label style={{
          fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: 500,
          color: 'var(--text-2)',
        }}>
          {label}
        </label>
      )}
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        rows={rows}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: '100%',
          background: 'var(--surface-2)',
          border: `1px solid ${error ? 'var(--danger)' : focused ? 'var(--brand)' : 'var(--border)'}`,
          borderRadius: 'var(--radius)',
          padding: '12px 14px',
          color: 'var(--text)',
          fontFamily: mono ? 'var(--font-mono)' : 'var(--font-body)',
          fontSize: mono ? '13px' : '15px',
          lineHeight: 1.7,
          resize: 'vertical',
          outline: focused ? '2px solid rgba(46,126,239,0.3)' : 'none',
          outlineOffset: '0',
          transition: 'border-color 150ms ease',
          opacity: disabled ? 0.5 : 1,
          ...style,
        }}
        {...props}
      />
      {error && (
        <span style={{ fontSize: '12px', color: 'var(--danger)' }}>{error}</span>
      )}
      {helper && !error && (
        <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{helper}</span>
      )}
    </div>
  )
}
