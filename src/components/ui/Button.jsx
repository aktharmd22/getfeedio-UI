import React from 'react'

const styles = {
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: 'var(--font-body)',
    fontSize: '14px',
    fontWeight: 500,
    borderRadius: 'var(--radius)',
    border: '1px solid transparent',
    cursor: 'pointer',
    transition: 'all 150ms ease',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    outline: 'none',
  },
  sizes: {
    sm: { padding: '6px 12px', fontSize: '13px' },
    md: { padding: '10px 20px', fontSize: '14px' },
    lg: { padding: '12px 24px', fontSize: '15px' },
  },
  variants: {
    primary: {
      background: 'var(--brand)',
      color: '#fff',
      borderColor: 'var(--brand)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text)',
      borderColor: 'var(--border)',
    },
    danger: {
      background: 'var(--danger-bg)',
      color: 'var(--danger)',
      borderColor: 'var(--danger)',
    },
    icon: {
      background: 'transparent',
      color: 'var(--text-2)',
      borderColor: 'transparent',
      padding: '8px',
    },
  },
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  style = {},
  className = '',
  as: Tag = 'button',
  ...props
}) {
  const combined = {
    ...styles.base,
    ...styles.sizes[size],
    ...styles.variants[variant],
    ...(disabled || loading ? { opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' } : {}),
    ...style,
  }

  return (
    <Tag
      type={Tag === 'button' ? type : undefined}
      style={combined}
      disabled={disabled || loading}
      onClick={onClick}
      className={className}
      {...props}
    >
      {loading && (
        <span
          style={{
            width: '14px', height: '14px', borderRadius: '50%',
            border: '2px solid currentColor', borderTopColor: 'transparent',
            animation: 'spin 600ms linear infinite', display: 'inline-block',
          }}
        />
      )}
      {children}
    </Tag>
  )
}
