import React, { useEffect } from 'react'
import { X } from 'lucide-react'

export function Modal({ open, onClose, children, maxWidth = '480px' }) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '16px',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          padding: '32px',
          width: '100%',
          maxWidth,
          position: 'relative',
          animation: 'fadeIn 150ms ease',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '16px', right: '16px',
            background: 'transparent', border: 'none',
            color: 'var(--text-3)', cursor: 'pointer',
            padding: '4px', borderRadius: '4px',
            display: 'flex', alignItems: 'center',
          }}
        >
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  )
}
