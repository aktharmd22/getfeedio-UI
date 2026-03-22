import React, { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle, XCircle, Loader } from 'lucide-react'
import api from '@/lib/axios'
import useAuthStore from '@/store/authStore'
import useUsageStore from '@/store/usageStore'
import { Button } from '@/components/ui/Button'

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const { setUsage } = useUsageStore()

  const [status, setStatus] = useState('loading') // loading | success | error
  const [message, setMessage] = useState('')

  useEffect(() => {
    const token = searchParams.get('token')
    const email = searchParams.get('email')

    if (!token || !email) {
      setStatus('error')
      setMessage('Invalid verification link.')
      return
    }

    api.get('/api/auth/verify-email', { params: { token, email } })
      .then(async (res) => {
        setMessage(res.data.message)
        if (res.data.token) {
          setAuth(res.data.user, res.data.token)
          try {
            const usageRes = await api.get('/api/me/usage')
            setUsage(usageRes.data)
          } catch { /* ignore */ }
        }
        setStatus('success')
      })
      .catch((err) => {
        setStatus('error')
        setMessage(err.response?.data?.error || 'Verification failed. The link may have expired.')
      })
  }, [])

  return (
    <>
      <Helmet><title>Verify Email — GetFeedio Tools</title></Helmet>

      <div style={{
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        padding: '16px', background: 'var(--bg)',
        backgroundImage: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(66,133,244,0.1) 0%, transparent 60%)',
      }}>
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          padding: 'clamp(32px, 5vw, 52px)',
          width: '100%', maxWidth: '400px',
          textAlign: 'center',
          boxShadow: '0 8px 40px rgba(0,0,0,0.3)',
          animation: 'fadeIn 200ms ease',
        }}>

          {status === 'loading' && (
            <>
              <Loader size={40} style={{ color: 'var(--brand)', margin: '0 auto 16px', animation: 'spin 1s linear infinite' }} />
              <h1 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Verifying…</h1>
              <p style={{ color: 'var(--text-2)', fontSize: '14px' }}>Please wait a moment.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div style={{
                width: '56px', height: '56px', borderRadius: '50%',
                background: 'var(--success-bg)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 18px',
              }}>
                <CheckCircle size={28} style={{ color: 'var(--success)' }} />
              </div>
              <h1 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '10px' }}>Email verified!</h1>
              <p style={{ color: 'var(--text-2)', fontSize: '14px', lineHeight: 1.65, marginBottom: '28px' }}>
                {message || 'Your account is active. Welcome to GetFeedio!'}
              </p>
              <Button variant="primary" size="md"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => navigate('/tools')}
              >
                Start using tools →
              </Button>
            </>
          )}

          {status === 'error' && (
            <>
              <div style={{
                width: '56px', height: '56px', borderRadius: '50%',
                background: 'var(--danger-bg)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 18px',
              }}>
                <XCircle size={28} style={{ color: 'var(--danger)' }} />
              </div>
              <h1 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>Verification failed</h1>
              <p style={{ color: 'var(--text-2)', fontSize: '14px', lineHeight: 1.65, marginBottom: '28px' }}>
                {message}
              </p>
              <Button variant="ghost" size="md"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => navigate('/login')}
              >
                Back to sign in
              </Button>
            </>
          )}

        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </>
  )
}
