import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Check, Zap, Shield, HelpCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import api from '@/lib/axios'
import useAuthStore from '@/store/authStore'

// Dynamically load Razorpay checkout script
function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

const FAQS = [
  { q: 'Is the Free plan really free forever?', a: 'Yes. The Free tier gives you access to all 115+ tools. No credit card, no trial period.' },
  { q: 'What payment methods are accepted?', a: 'We use Razorpay which accepts all major Indian cards, UPI, net banking, and wallets.' },
  { q: 'Can I cancel anytime?', a: 'Yes. Pro is a monthly subscription. Cancel anytime from your dashboard — no questions asked.' },
  { q: 'Do you store my tool inputs?', a: 'No. All tools run in your browser. We never see or store what you type.' },
  { q: 'What is the Teams plan?', a: 'Teams is coming soon. Join the waitlist and we\'ll notify you when it launches.' },
  { q: 'Can I get a refund?', a: 'Yes, within 7 days of purchase if you\'re not satisfied. Email us and we\'ll process it same day.' },
]

export default function Pricing() {
  const [plans, setPlans] = useState([])
  const [billing, setBilling] = useState('monthly')
  const [loading, setLoading] = useState(true)
  const [waitlistJoining, setWaitlistJoining] = useState(false)
  const [waitlistJoined, setWaitlistJoined] = useState(false)
  const [showWaitlistPopup, setShowWaitlistPopup] = useState(false)
  const { user, setAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleUpgradeSuccess = (updatedUser) => {
    const token = localStorage.getItem('gf_token')
    setAuth(updatedUser, token)
    navigate('/tools')
  }

  useEffect(() => {
    api.get('/api/plans').then((res) => {
      setPlans(res.data)
    }).catch(() => {
      setPlans(FALLBACK_PLANS)
    }).finally(() => setLoading(false))
  }, [])

  // Initialise joined state from user object
  useEffect(() => {
    if (user?.waitlist_joined_at) setWaitlistJoined(true)
  }, [user])

  const handleJoinWaitlist = async () => {
    if (!user) { navigate('/login'); return }
    if (waitlistJoined) return
    setWaitlistJoining(true)
    try {
      await api.post('/api/waitlist/join')
      setWaitlistJoined(true)
      setShowWaitlistPopup(true)
      setTimeout(() => setShowWaitlistPopup(false), 4000)
    } catch {
      // ignore
    } finally {
      setWaitlistJoining(false)
    }
  }

  const displayPlans = loading ? FALLBACK_PLANS : plans

  return (
    <>
      {/* Waitlist success popup */}
      {showWaitlistPopup && (
        <div style={{
          position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 9999, display: 'flex', alignItems: 'center', gap: '10px',
          background: '#111', border: '1px solid rgba(34,197,94,0.4)',
          borderRadius: '12px', padding: '14px 24px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          animation: 'slideUp 0.3s ease',
        }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: '50%',
            background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <Check size={14} style={{ color: '#22c55e' }} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '14px', color: '#fff' }}>You're on the list!</div>
            <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' }}>We'll notify you when Pro launches.</div>
          </div>
          <button onClick={() => setShowWaitlistPopup(false)} style={{
            marginLeft: '8px', background: 'none', border: 'none',
            color: 'var(--text-3)', cursor: 'pointer', fontSize: '16px', lineHeight: 1,
          }}>✕</button>
        </div>
      )}

      <Helmet>
        <title>Pricing — GetFeedio Tools | Free & Pro Plans</title>
        <meta name="description" content="GetFeedio is free for everyone. Upgrade to Pro for unlimited uses, priority access, and more. Plans starting at ₹99/month." />
        <link rel="canonical" href="https://getfeedio.com/pricing" />
      </Helmet>

      <div className="page-content">
        <div className="container" style={{ maxWidth: '960px' }}>

          {/* Hero */}
          <section style={{ textAlign: 'center', paddingBottom: 'clamp(40px,5vw,64px)' }}>
            <h1 style={{ fontSize: 'clamp(32px,6vw,52px)', fontWeight: 800, lineHeight: 1.1, marginBottom: '16px', letterSpacing: '-0.03em' }}>
              Simple, honest pricing
            </h1>
            <p style={{ fontSize: 'clamp(16px,2vw,19px)', color: 'var(--text-2)', lineHeight: 1.65, maxWidth: '520px', margin: '0 auto 28px' }}>
              Start free. Upgrade only when you need more. No dark patterns, no hidden limits.
            </p>

            {/* Billing toggle */}
            <div style={{
              display: 'inline-flex', background: 'var(--surface-2)', borderRadius: '10px',
              padding: '3px', border: '1px solid var(--border)',
            }}>
              {['monthly', 'yearly'].map((b) => (
                <button key={b} onClick={() => setBilling(b)} style={{
                  padding: '7px 20px', borderRadius: '8px',
                  border: 'none', cursor: 'pointer',
                  background: billing === b ? 'var(--surface)' : 'transparent',
                  color: billing === b ? 'var(--text)' : 'var(--text-3)',
                  fontSize: '14px', fontWeight: 600,
                  boxShadow: billing === b ? 'var(--shadow-sm)' : 'none',
                  transition: 'all 150ms ease',
                }}>
                  {b === 'monthly' ? 'Monthly' : 'Yearly'}
                  {b === 'yearly' && (
                    <span style={{
                      marginLeft: '6px', fontSize: '11px', fontWeight: 700,
                      padding: '2px 6px', borderRadius: '8px',
                      background: '#22c55e20', color: '#22c55e',
                    }}>Save 30%</span>
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* Plans grid */}
          <section style={{ paddingBottom: 'clamp(48px,6vw,80px)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '16px', alignItems: 'stretch' }}>
              {displayPlans.map((plan) => (
                <PlanCard key={plan.slug} plan={plan} billing={billing} user={user} navigate={navigate} onUpgradeSuccess={handleUpgradeSuccess} />
              ))}
            </div>
          </section>

          {/* Feature comparison table */}
          <section style={{ paddingBottom: 'clamp(48px,6vw,80px)' }}>
            <h2 style={{ fontSize: 'clamp(18px,2.5vw,24px)', fontWeight: 700, textAlign: 'center', marginBottom: '24px' }}>
              What's included
            </h2>
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)', overflow: 'hidden',
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--surface-2)' }}>
                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: 600, color: 'var(--text-2)', borderBottom: '1px solid var(--border)' }}>Feature</th>
                    {['Starter', 'Basic', 'Pro'].map((t) => (
                      <th key={t} style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 700, color: 'var(--text)', borderBottom: '1px solid var(--border)', borderLeft: '1px solid var(--border)' }}>{t}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((row, i) => (
                    <tr key={row.feature} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--surface-2)' }}>
                      <td style={{ padding: '13px 20px', color: 'var(--text-2)', borderBottom: i === COMPARISON.length - 1 ? 'none' : '1px solid var(--border)' }}>{row.feature}</td>
                      {row.values.map((v, j) => (
                        <td key={j} style={{ padding: '13px 16px', textAlign: 'center', borderLeft: '1px solid var(--border)', borderBottom: i === COMPARISON.length - 1 ? 'none' : '1px solid var(--border)', color: 'var(--text)' }}>
                          {typeof v === 'boolean'
                            ? (v ? <Check size={15} style={{ color: '#22c55e', margin: '0 auto', display: 'block' }} /> : <span style={{ color: 'var(--text-3)' }}>—</span>)
                            : <span style={{ fontWeight: v === 'Unlimited' || v === '20/day' ? 600 : 400, color: v === 'Unlimited' ? 'var(--brand)' : 'var(--text)' }}>{v}</span>
                          }
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* FAQ */}
          <section style={{ paddingBottom: 'clamp(48px,6vw,80px)' }}>
            <h2 style={{ fontSize: 'clamp(18px,2.5vw,24px)', fontWeight: 700, textAlign: 'center', marginBottom: '24px' }}>
              Frequently asked questions
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: '16px' }}>
              {FAQS.map((f) => (
                <div key={f.q} style={{
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', padding: '20px',
                }}>
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
                    <HelpCircle size={16} style={{ color: 'var(--brand)', flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)' }}>{f.q}</span>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.65, margin: '0 0 0 26px' }}>{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Waitlist */}
          <section id="waitlist" style={{
            background: 'var(--brand-dim)', border: '1px solid rgba(46,126,239,0.2)',
            borderRadius: 'var(--radius-xl)', padding: 'clamp(24px,4vw,48px)',
            textAlign: 'center', marginBottom: 'clamp(48px,6vw,80px)',
          }}>
            <Zap size={28} style={{ color: 'var(--brand)', margin: '0 auto 12px' }} />
            <h2 style={{ fontSize: 'clamp(18px,2.5vw,24px)', fontWeight: 700, marginBottom: '10px' }}>
              Join the Pro waitlist
            </h2>
            <p style={{ color: 'var(--text-2)', fontSize: '14px', lineHeight: 1.65, maxWidth: '420px', margin: '0 auto 20px' }}>
              Pro is launching soon. Join the waitlist and get early-bird pricing — 40% off for the first 3 months.
            </p>
            <Button
              variant="primary"
              onClick={handleJoinWaitlist}
              disabled={waitlistJoining || waitlistJoined}
              style={{ padding: '11px 28px', fontSize: '15px', opacity: waitlistJoined ? 0.7 : 1 }}
            >
              {waitlistJoining ? 'Joining…' : waitlistJoined ? <><Check size={15} style={{ display: 'inline', marginRight: '6px' }} />Joined!</> : user ? 'Join waitlist' : 'Sign in to join waitlist'}
            </Button>
          </section>

        </div>
      </div>
    </>
  )
}

function PlanCard({ plan, billing, user, navigate, onUpgradeSuccess }) {
  const price = billing === 'yearly' ? plan.price_yearly : plan.price_monthly
  const isComingSoon = plan.badge === 'Coming Soon'
  const isFree = plan.price_monthly === 0
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState('')

  const handleClick = async () => {
    setPayError('')

    if (isComingSoon) {
      document.getElementById('waitlist')?.scrollIntoView({ behavior: 'smooth' })
      return
    }

    if (isFree) {
      navigate(user ? '/tools' : '/login')
      return
    }

    // Pro plan — needs login
    if (!user) {
      navigate('/login')
      return
    }

    // Already pro
    if (user.role === 'pro') return

    setPaying(true)
    try {
      const loaded = await loadRazorpay()
      if (!loaded) { setPayError('Could not load payment gateway. Check your connection.'); return }

      const { data } = await api.post('/api/payment/create-order', {
        plan_slug: plan.slug,
        billing,
      })

      const options = {
        key: data.key_id,
        amount: data.amount,
        currency: 'INR',
        name: 'GetFeedio Tools',
        description: `Pro Plan — ${billing === 'yearly' ? 'Yearly' : 'Monthly'}`,
        order_id: data.order_id,
        prefill: { name: data.user.name, email: data.user.email },
        theme: { color: '#2563eb' },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/api/payment/verify', {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              billing,
            })
            onUpgradeSuccess(verifyRes.data.user)
          } catch {
            setPayError('Payment received but verification failed. Contact support.')
          }
        },
        modal: {
          ondismiss: () => setPaying(false),
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', () => {
        setPayError('Payment failed. Please try again.')
        setPaying(false)
      })
      rzp.open()
    } catch (err) {
      setPayError(err.response?.data?.error || 'Something went wrong. Please try again.')
      setPaying(false)
    }
  }

  const isCurrentPlan = user?.role === plan.slug

  return (
    <div style={{
      background: 'var(--surface)',
      border: `2px solid ${plan.is_highlighted ? plan.highlight_color || 'var(--brand)' : 'var(--border)'}`,
      borderRadius: 'var(--radius-xl)',
      padding: '28px',
      position: 'relative',
      display: 'flex', flexDirection: 'column',
    }}>
      {plan.badge && (
        <span style={{
          position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)',
          background: plan.is_highlighted ? (plan.highlight_color || 'var(--brand)') : 'var(--surface-2)',
          color: plan.is_highlighted ? '#fff' : 'var(--text-2)',
          fontSize: '11px', fontWeight: 700, padding: '3px 14px', borderRadius: '12px',
          whiteSpace: 'nowrap',
        }}>{plan.badge}</span>
      )}

      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', marginBottom: '8px' }}>
          {plan.name}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
          {price === 0 ? (
            <span style={{ fontSize: '36px', fontWeight: 800, color: 'var(--text)' }}>Free</span>
          ) : (
            <>
              <span style={{ fontSize: '13px', color: 'var(--text-3)', alignSelf: 'flex-start', marginTop: '6px' }}>₹</span>
              <span style={{ fontSize: '36px', fontWeight: 800, color: plan.highlight_color || 'var(--text)' }}>
                {price}
              </span>
              <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>
                /{billing === 'yearly' ? 'yr' : 'mo'}
              </span>
            </>
          )}
        </div>
        {billing === 'yearly' && price > 0 && (
          <div style={{ fontSize: '12px', color: '#22c55e', marginTop: '4px', fontWeight: 600 }}>
            Save ₹{((plan.price_monthly * 12) - plan.price_yearly).toFixed(0)} vs monthly
          </div>
        )}
      </div>

      <ul style={{ listStyle: 'none', margin: '0 0 24px', padding: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {(plan.features || []).map((f, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '14px', color: 'var(--text-2)' }}>
            <Check size={14} style={{ color: plan.highlight_color || '#22c55e', flexShrink: 0, marginTop: '2px' }} />
            {f}
          </li>
        ))}
      </ul>

      {payError && (
        <div style={{
          marginBottom: '12px', padding: '10px 12px', borderRadius: 'var(--radius)',
          background: 'var(--danger-bg)', border: '1px solid var(--danger)',
          color: 'var(--danger)', fontSize: '12px', lineHeight: 1.5,
        }}>
          {payError}
        </div>
      )}

      <button
        onClick={handleClick}
        disabled={paying || isCurrentPlan}
        style={{
          width: '100%', padding: '11px', borderRadius: 'var(--radius-lg)',
          border: `1px solid ${plan.is_highlighted ? (plan.highlight_color || 'var(--brand)') : 'var(--border)'}`,
          background: plan.is_highlighted ? (plan.highlight_color || 'var(--brand)') : 'transparent',
          color: plan.is_highlighted ? '#fff' : 'var(--text)',
          fontSize: '14px', fontWeight: 600,
          cursor: (paying || isCurrentPlan) ? 'not-allowed' : 'pointer',
          opacity: (paying || isCurrentPlan) ? 0.75 : 1,
          transition: 'all 150ms ease',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
        }}
        onMouseEnter={(e) => { if (!plan.is_highlighted && !paying) { e.currentTarget.style.background = 'var(--surface-2)' } }}
        onMouseLeave={(e) => { if (!plan.is_highlighted) { e.currentTarget.style.background = 'transparent' } }}
      >
        {paying && <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />}
        {isCurrentPlan ? 'Current plan' : (plan.cta_label || 'Get started')}
      </button>
    </div>
  )
}

const FALLBACK_PLANS = [
  { id: 1, name: 'Starter', slug: 'free', price_monthly: 0, price_yearly: 0, features: ['Access to all 38+ tools', '10 uses per day', 'No credit card required', 'Browser-based — no data stored'], cta_label: 'Start for free', is_highlighted: false, is_active: true, sort_order: 1 },
  { id: 2, name: 'Basic', slug: 'basic', badge: 'Popular', price_monthly: 79, price_yearly: 699, features: ['Everything in Starter', '100 uses per day', 'Priority tool access', 'Email support'], cta_label: 'Get Basic', is_highlighted: false, is_active: true, sort_order: 2 },
  { id: 3, name: 'Pro', slug: 'pro', badge: 'Best Value', price_monthly: 199, price_yearly: 1799, features: ['Everything in Basic', 'Unlimited uses per day', 'Early access to new tools', 'Priority support', 'No ads ever'], cta_label: 'Go Pro', highlight_color: '#2563eb', is_highlighted: true, is_active: true, sort_order: 3 },
]

const COMPARISON = [
  { feature: 'Tool uses per day', values: ['10', '100', 'Unlimited'] },
  { feature: 'Access to all 38+ tools', values: [true, true, true] },
  { feature: 'Browser-based (no data stored)', values: [true, true, true] },
  { feature: 'No credit card required', values: [true, true, false] },
  { feature: 'Priority tool access', values: [false, true, true] },
  { feature: 'Early access to new tools', values: [false, false, true] },
  { feature: 'Email support', values: [false, true, true] },
  { feature: 'Priority support', values: [false, false, true] },
  { feature: 'No ads ever', values: [false, false, true] },
]
