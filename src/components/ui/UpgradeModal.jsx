import React from 'react'
import { Modal } from './Modal'
import { Button } from './Button'
import { useNavigate } from 'react-router-dom'

/**
 * UpgradeModal
 * Shows different content based on tier:
 *   guest  → nudge to sign in (free, 20/day)
 *   free   → nudge to upgrade to Pro
 */
export function UpgradeModal({ open, onClose, tier = 'guest', limit = 3 }) {
  const navigate = useNavigate()

  const isGuest = tier === 'guest'

  return (
    <Modal open={open} onClose={onClose} maxWidth="440px">
      <div style={{ textAlign: 'center' }}>
        {/* Icon */}
        <div style={{
          width: '52px', height: '52px', borderRadius: '50%',
          background: 'var(--brand-dim)', color: 'var(--brand)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          fontSize: '22px',
        }}>
          {isGuest ? '🔒' : '⚡'}
        </div>

        {/* Title */}
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>
          {isGuest
            ? `You've used all ${limit} free uses today`
            : "You've hit your daily limit"}
        </h2>

        {/* Body */}
        <p style={{ color: 'var(--text-2)', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
          {isGuest
            ? 'Sign in with Google — it\'s free — and get 20 uses per day.'
            : 'Upgrade to Pro for unlimited access to all 15 tools.'}
        </p>

        {/* CTA */}
        {isGuest ? (
          <Button
            variant="primary"
            size="lg"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => { onClose(); navigate('/login') }}
          >
            <GoogleIcon /> Sign in with Google — it's free
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => { onClose(); navigate('/pricing') }}
          >
            Upgrade to Pro
          </Button>
        )}

        {/* Sub text */}
        <p style={{ marginTop: '14px', fontSize: '13px', color: 'var(--text-3)' }}>
          {isGuest
            ? 'No credit card needed. Resets at midnight.'
            : 'Or wait — resets at midnight.'}
        </p>
      </div>
    </Modal>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
    </svg>
  )
}
