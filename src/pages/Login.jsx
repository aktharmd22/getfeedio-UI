import React, { useState, useEffect, useRef } from 'react'
import { Helmet } from 'react-helmet-async'
import { useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { Eye, EyeOff, LogIn, UserPlus, Mail, Zap, Shield, Sparkles, RefreshCw } from 'lucide-react'
import api from '@/lib/axios'
import useAuthStore from '@/store/authStore'
import useUsageStore from '@/store/usageStore'
import useSettingsStore from '@/store/settingsStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export default function Login() {
  const navigate = useNavigate()
  const { user, setAuth }   = useAuthStore()
  const { setUsage }        = useUsageStore()
  const { guestDailyLimit, freeDailyLimit } = useSettingsStore()

  // tab: 'signin' | 'signup'
  const [tab, setTab]         = useState('signin')
  const [emailMode, setEmailMode] = useState(false) // show email login form
  const [showPass, setShowPass]   = useState(false)
  const [showPass2, setShowPass2] = useState(false)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')
  // OTP flow state
  const [otpEmail, setOtpEmail]   = useState('')   // email pending OTP
  const [otpStage, setOtpStage]   = useState(false) // show OTP entry screen
  const [otp, setOtp]             = useState(['', '', '', '', '', ''])
  const [resendCooldown, setResendCooldown] = useState(0)

  const [loginEmail, setLoginEmail]       = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [signupName, setSignupName]         = useState('')
  const [signupEmail, setSignupEmail]       = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [signupConfirm, setSignupConfirm]   = useState('')

  useEffect(() => { if (user) navigate('/tools') }, [user])

  const switchTab = (t) => { setTab(t); setError(''); setEmailMode(false) }

  const afterLogin = async (userData, token) => {
    setAuth(userData, token)
    try { const r = await api.get('/api/me/usage'); setUsage(r.data) } catch {}
    navigate(userData.role === 'admin' ? '/admin' : '/tools')
  }

  const handleGoogleSuccess = async (cr) => {
    setError(''); setLoading(true)
    try {
      const res = await api.post('/api/auth/google', { credential: cr.credential })
      await afterLogin(res.data.user, res.data.token)
    } catch { setError('Google sign-in failed. Please try again.') }
    finally { setLoading(false) }
  }

  const handleLogin = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const res = await api.post('/api/auth/login', { email: loginEmail, password: loginPassword })
      await afterLogin(res.data.user, res.data.token)
    } catch (err) { setError(err.response?.data?.error || 'Invalid email or password.') }
    finally { setLoading(false) }
  }

  const handleSignup = async (e) => {
    e.preventDefault(); setError('')
    if (signupPassword !== signupConfirm) { setError('Passwords do not match.'); return }
    setLoading(true)
    try {
      await api.post('/api/auth/send-otp', {
        name: signupName, email: signupEmail,
        password: signupPassword, password_confirmation: signupConfirm,
      })
      setOtpEmail(signupEmail)
      setOtp(['', '', '', '', '', ''])
      setOtpStage(true)
      startResendCooldown()
    } catch (err) {
      const errs = err.response?.data?.errors
      setError(errs ? Object.values(errs).flat().join(' ') : (err.response?.data?.message || 'Sign up failed.'))
    } finally { setLoading(false) }
  }

  const startResendCooldown = () => {
    setResendCooldown(60)
    const interval = setInterval(() => {
      setResendCooldown((c) => { if (c <= 1) { clearInterval(interval); return 0 } return c - 1 })
    }, 1000)
  }

  const handleVerifyOtp = async (otpValue) => {
    setError(''); setLoading(true)
    try {
      const res = await api.post('/api/auth/verify-otp', { email: otpEmail, otp: otpValue })
      await afterLogin(res.data.user, res.data.token)
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP. Please try again.')
      setOtp(['', '', '', '', '', ''])
    } finally { setLoading(false) }
  }

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return
    setError('')
    try {
      await api.post('/api/auth/resend-otp', { email: otpEmail })
      setOtp(['', '', '', '', '', ''])
      startResendCooldown()
    } catch (err) {
      setError(err.response?.data?.error || 'Could not resend OTP.')
    }
  }

  // ── OTP entry screen ────────────────────────────────────────────
  if (otpStage) {
    return (
      <AuthShell>
        <Helmet><title>Enter verification code — GetFeedio Tools</title></Helmet>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            background: 'linear-gradient(135deg,rgba(59,130,246,0.15),rgba(99,102,241,0.15))',
            border: '1px solid rgba(59,130,246,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px', color: 'var(--brand)',
          }}>
            <Mail size={28} />
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '8px', letterSpacing: '-0.02em' }}>
            Check your email
          </h1>
          <p style={{ color: 'var(--text-3)', fontSize: '14px', lineHeight: 1.7, marginBottom: '6px' }}>
            We sent a 6-digit code to
          </p>
          <p style={{ color: 'var(--text)', fontSize: '14px', fontWeight: 600, marginBottom: '28px' }}>
            {otpEmail}
          </p>

          {error && (
            <div style={{
              padding: '10px 14px', borderRadius: 'var(--radius)',
              background: 'var(--danger-bg)', border: '1px solid var(--danger)',
              color: 'var(--danger)', fontSize: '13px', marginBottom: '20px',
            }}>
              {error}
            </div>
          )}

          <OtpInput
            value={otp}
            onChange={setOtp}
            onComplete={handleVerifyOtp}
            disabled={loading}
          />

          <Button
            variant="primary" size="md"
            loading={loading}
            style={{ justifyContent: 'center', width: '100%', marginTop: '20px' }}
            onClick={() => handleVerifyOtp(otp.join(''))}
            disabled={otp.join('').length < 6}
          >
            Verify & create account
          </Button>

          <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <button
              onClick={handleResendOtp}
              disabled={resendCooldown > 0}
              style={{
                background: 'none', border: 'none',
                color: resendCooldown > 0 ? 'var(--text-3)' : 'var(--brand)',
                fontSize: '13px', cursor: resendCooldown > 0 ? 'default' : 'pointer',
                display: 'flex', alignItems: 'center', gap: '5px',
              }}
            >
              <RefreshCw size={13} />
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
            </button>
          </div>

          <button
            onClick={() => { setOtpStage(false); setError(''); setOtp(['', '', '', '', '', '']) }}
            style={{ background: 'none', border: 'none', color: 'var(--text-3)', fontSize: '13px', cursor: 'pointer', marginTop: '16px', display: 'block', width: '100%' }}
          >
            ← Change email
          </button>
        </div>
      </AuthShell>
    )
  }

  return (
    <>
      <Helmet>
        <title>{tab === 'signup' ? 'Create Account' : 'Sign In'} — GetFeedio Tools</title>
      </Helmet>

      <div style={{
        paddingTop: 'var(--header-h)',
        minHeight: '100vh',
        display: 'flex',
        background: 'var(--bg)',
        backgroundImage: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(66,133,244,0.12) 0%, transparent 60%)',
      }}>

        {/* ── Left panel (features) — hidden on mobile ── */}
        <div className="hide-mobile" style={{
          width: '400px', flexShrink: 0,
          background: 'linear-gradient(160deg, #0d1117 0%, #111827 100%)',
          borderRight: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column',
          padding: '40px 36px',
          position: 'sticky',
          top: 'var(--header-h)',
          height: 'calc(100vh - var(--header-h))',
          overflowY: 'auto',
        }}>
          <div style={{ flex: 1 }}>
            <h2 style={{
              fontSize: '28px', fontWeight: 800, lineHeight: 1.2,
              letterSpacing: '-0.03em', marginBottom: '12px', color: '#f1f5f9',
            }}>
              115+ free tools<br />for everyone.
            </h2>
            <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: 1.7, marginBottom: '40px' }}>
              Text utilities, developer tools, and calculators — all free, all instant, right in your browser.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {[
                { icon: <Zap size={16} />, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)',
                  title: `${freeDailyLimit ?? 20} free uses/day`, desc: 'Sign in for more. No credit card.' },
                { icon: <Shield size={16} />, color: '#22c55e', bg: 'rgba(34,197,94,0.12)',
                  title: 'Private by design', desc: 'Your data never leaves your browser.' },
                { icon: <Sparkles size={16} />, color: '#a78bfa', bg: 'rgba(167,139,250,0.12)',
                  title: 'Always free', desc: 'Core tools are free forever, no strings.' },
              ].map((f) => (
                <div key={f.title} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px',
                    background: f.bg, border: `1px solid ${f.color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: f.color, flexShrink: 0,
                  }}>{f.icon}</div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0', marginBottom: '2px' }}>{f.title}</div>
                    <div style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5 }}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: '12px', color: '#334155', marginTop: '40px' }}>
            © {new Date().getFullYear()} GetFeedio Tools
          </div>
        </div>

        {/* ── Right panel (form) ── */}
        <div style={{
          flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
          padding: '40px 16px 48px',
          overflowY: 'auto',
        }}>
          <div style={{ width: '100%', maxWidth: '420px', animation: 'fadeIn 200ms ease' }}>

            {/* Tab switcher */}
            <div style={{
              display: 'flex', background: 'var(--surface)',
              border: '1px solid var(--border)', borderRadius: '12px',
              padding: '4px', marginBottom: '28px',
            }}>
              {[
                { key: 'signin', label: 'Sign in' },
                { key: 'signup', label: 'Create account' },
              ].map((t) => (
                <button key={t.key} onClick={() => switchTab(t.key)} style={{
                  flex: 1, padding: '9px 16px', borderRadius: '8px', border: 'none',
                  background: tab === t.key ? 'var(--brand)' : 'transparent',
                  color: tab === t.key ? '#fff' : 'var(--text-2)',
                  fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div style={{
                padding: '11px 14px', borderRadius: 'var(--radius)',
                background: 'var(--danger-bg)', border: '1px solid var(--danger)',
                color: 'var(--danger)', fontSize: '13px', marginBottom: '20px',
                lineHeight: 1.5,
              }}>
                {error}
              </div>
            )}

            {/* ── SIGN IN ── */}
            {tab === 'signin' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {!emailMode ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => setError('Google sign-in failed.')}
                        theme="filled_black" shape="rectangular" size="large"
                        text="continue_with" width="388"
                      />
                    </div>

                    <Divider />

                    <button onClick={() => setEmailMode(true)} style={outlineBtn}>
                      <LogIn size={15} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                      Continue with email & password
                    </button>
                  </>
                ) : (
                  <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <Input label="Email" type="email" placeholder="you@example.com"
                      value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
                    <div style={{ position: 'relative' }}>
                      <Input label="Password" type={showPass ? 'text' : 'password'} placeholder="Your password"
                        value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                      <EyeBtn show={showPass} toggle={() => setShowPass(!showPass)} />
                    </div>
                    <Button type="submit" variant="primary" size="md" loading={loading}
                      style={{ justifyContent: 'center', width: '100%' }}>
                      <LogIn size={15} /> Sign in
                    </Button>
                    <button type="button" onClick={() => setEmailMode(false)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-3)', fontSize: '13px', cursor: 'pointer', padding: '4px' }}>
                      ← Other sign-in options
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* ── SIGN UP ── */}
            {tab === 'signup' && (
              <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px' }}>
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => setError('Google sign-in failed.')}
                    theme="filled_black" shape="rectangular" size="large"
                    text="signup_with" width="388"
                  />
                </div>

                <Divider label="or sign up with email" />

                <Input label="Full name" type="text" placeholder="Jane Doe"
                  value={signupName} onChange={(e) => setSignupName(e.target.value)} required />
                <Input label="Email address" type="email" placeholder="you@example.com"
                  value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} required />
                <div style={{ position: 'relative' }}>
                  <Input label="Password" type={showPass ? 'text' : 'password'} placeholder="At least 8 characters"
                    value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} required />
                  <EyeBtn show={showPass} toggle={() => setShowPass(!showPass)} />
                </div>
                <div style={{ position: 'relative' }}>
                  <Input label="Confirm password" type={showPass2 ? 'text' : 'password'} placeholder="Repeat password"
                    value={signupConfirm} onChange={(e) => setSignupConfirm(e.target.value)} required />
                  <EyeBtn show={showPass2} toggle={() => setShowPass2(!showPass2)} />
                </div>

                <Button type="submit" variant="primary" size="md" loading={loading}
                  style={{ justifyContent: 'center', width: '100%', marginTop: '4px' }}>
                  <UserPlus size={15} /> Create free account
                </Button>

                <p style={{ fontSize: '12px', color: 'var(--text-3)', textAlign: 'center', lineHeight: 1.6 }}>
                  By signing up you agree to our terms. We'll send a verification email to activate your account.
                </p>
              </form>
            )}

            {/* Bottom note */}
            <div style={{
              marginTop: '28px', padding: '14px 16px',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', fontSize: '13px', color: 'var(--text-3)',
              lineHeight: 1.65, textAlign: 'center',
            }}>
              Guests get <strong style={{ color: 'var(--text-2)' }}>{guestDailyLimit ?? 5} free uses/day</strong> without an account.
              Sign in for <strong style={{ color: 'var(--text-2)' }}>{freeDailyLimit ?? 20}/day</strong> — no credit card ever.
            </div>

          </div>
        </div>
      </div>
    </>
  )
}

/* ── Helpers ── */

function AuthShell({ children }) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'calc(var(--header-h) + 32px) 16px 32px', background: 'var(--bg)',
      backgroundImage: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(66,133,244,0.1) 0%, transparent 60%)',
    }}>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)', padding: 'clamp(32px,5vw,52px)',
        width: '100%', maxWidth: '420px', boxShadow: '0 8px 40px rgba(0,0,0,0.3)',
        animation: 'fadeIn 200ms ease',
      }}>
        {children}
      </div>
    </div>
  )
}

function Divider({ label = 'or' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '4px 0' }}>
      <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
      <span style={{ fontSize: '12px', color: 'var(--text-3)', whiteSpace: 'nowrap' }}>{label}</span>
      <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
    </div>
  )
}

function EyeBtn({ show, toggle }) {
  return (
    <button type="button" onClick={toggle} style={{
      position: 'absolute', right: '12px', bottom: '11px',
      background: 'none', border: 'none', color: 'var(--text-3)',
      cursor: 'pointer', display: 'flex', alignItems: 'center',
    }}>
      {show ? <EyeOff size={15} /> : <Eye size={15} />}
    </button>
  )
}

function OtpInput({ value, onChange, onComplete, disabled }) {
  const refs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)]

  useEffect(() => { refs[0].current?.focus() }, [])

  const handleChange = (i, char) => {
    const v = char.replace(/\D/g, '').slice(-1)
    const next = [...value]
    next[i] = v
    onChange(next)
    if (v && i < 5) refs[i + 1].current?.focus()
    if (next.every(Boolean)) onComplete(next.join(''))
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !value[i] && i > 0) {
      refs[i - 1].current?.focus()
    }
    if (e.key === 'ArrowLeft' && i > 0) refs[i - 1].current?.focus()
    if (e.key === 'ArrowRight' && i < 5) refs[i + 1].current?.focus()
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    const next = [...value]
    pasted.split('').forEach((c, i) => { if (i < 6) next[i] = c })
    onChange(next)
    const focusIdx = Math.min(pasted.length, 5)
    refs[focusIdx].current?.focus()
    if (pasted.length === 6) onComplete(pasted)
  }

  return (
    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
      {value.map((digit, i) => (
        <input
          key={i}
          ref={refs[i]}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          style={{
            width: '48px', height: '56px',
            textAlign: 'center', fontSize: '24px', fontWeight: 700,
            background: 'var(--surface-2)', border: `2px solid ${digit ? 'var(--brand)' : 'var(--border)'}`,
            borderRadius: 'var(--radius)', color: 'var(--text)',
            outline: 'none', caretColor: 'transparent',
            transition: 'border-color 150ms ease',
            opacity: disabled ? 0.6 : 1,
          }}
          onFocus={(e) => { e.target.select(); e.target.style.borderColor = 'var(--brand)' }}
          onBlur={(e) => { if (!digit) e.target.style.borderColor = 'var(--border)' }}
        />
      ))}
    </div>
  )
}

const outlineBtn = {
  width: '100%', padding: '11px 16px',
  background: 'var(--surface)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius)', color: 'var(--text-2)',
  fontSize: '14px', cursor: 'pointer', transition: 'all 150ms ease',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
}
