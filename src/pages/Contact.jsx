import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Mail, Clock, Send, CheckCircle, MessageSquare, Bug, Lightbulb, Briefcase } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import api from '@/lib/axios'
import useAuthStore from '@/store/authStore'

const SUBJECTS = [
  { value: 'General question',  icon: <MessageSquare size={14} /> },
  { value: 'Bug report',        icon: <Bug size={14} /> },
  { value: 'Feature request',   icon: <Lightbulb size={14} /> },
  { value: 'Tool suggestion',   icon: <Lightbulb size={14} /> },
  { value: 'Business inquiry',  icon: <Briefcase size={14} /> },
  { value: 'Other',             icon: <MessageSquare size={14} /> },
]

export default function Contact() {
  const { user } = useAuthStore()

  const [form, setForm] = useState({
    name:    user?.name  || '',
    email:   user?.email || '',
    subject: SUBJECTS[0].value,
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [success, setSuccess] = useState(false)

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/api/contact', form)
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Contact Us — GetFeedio Tools</title>
        <meta name="description" content="Get in touch with the GetFeedio team. Report bugs, suggest tools, or ask any question — we reply within 24 hours." />
        <link rel="canonical" href="https://getfeedio.com/contact" />
      </Helmet>

      <div className="page-content" style={{
        backgroundImage: 'radial-gradient(ellipse 70% 40% at 50% 0%, rgba(66,133,244,0.07) 0%, transparent 65%)',
      }}>
        <div className="container" style={{ maxWidth: '580px', paddingTop: 'clamp(40px, 6vw, 80px)', paddingBottom: 'clamp(48px, 6vw, 80px)' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <div style={{
              width: '52px', height: '52px', borderRadius: '16px',
              background: 'var(--brand-dim)',
              border: '1px solid rgba(66,133,244,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 18px', color: 'var(--brand)',
            }}>
              <MessageSquare size={24} />
            </div>
            <h1 style={{
              fontSize: 'clamp(26px, 5vw, 38px)', fontWeight: 800,
              letterSpacing: '-0.03em', marginBottom: '10px',
            }}>
              Get in touch
            </h1>
            <p style={{ fontSize: '15px', color: 'var(--text-2)', lineHeight: 1.65 }}>
              Bug report, feature request, or just want to say hi —<br />
              we read everything and reply within 24 hours.
            </p>
          </div>

          {/* Info pills */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '28px', flexWrap: 'wrap' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '7px',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: '20px', padding: '6px 14px',
              fontSize: '13px', color: 'var(--text-2)',
            }}>
              <Mail size={13} style={{ color: 'var(--brand)' }} />
              founder@getfeedio.com
            </div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '7px',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: '20px', padding: '6px 14px',
              fontSize: '13px', color: 'var(--text-2)',
            }}>
              <Clock size={13} style={{ color: 'var(--success)' }} />
              Replies within 24 hours
            </div>
          </div>

          {/* Card */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            padding: 'clamp(24px, 4vw, 40px)',
            boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
          }}>
            {success ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{
                  width: '56px', height: '56px', borderRadius: '50%',
                  background: 'var(--success-bg)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 18px',
                }}>
                  <CheckCircle size={28} style={{ color: 'var(--success)' }} />
                </div>
                <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Message sent!</h2>
                <p style={{ color: 'var(--text-2)', fontSize: '14px', lineHeight: 1.65 }}>
                  Thanks for reaching out. We'll reply to<br />
                  <strong style={{ color: 'var(--text)' }}>{form.email}</strong> within 24 hours.
                </p>
                <button
                  onClick={() => { setSuccess(false); setForm(f => ({ ...f, message: '' })) }}
                  style={{
                    marginTop: '20px', background: 'none', border: 'none',
                    color: 'var(--brand)', fontSize: '14px', cursor: 'pointer',
                    fontWeight: 500,
                  }}
                >
                  Send another message →
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                {error && (
                  <div style={{
                    padding: '11px 14px', borderRadius: 'var(--radius)',
                    background: 'var(--danger-bg)', border: '1px solid var(--danger)',
                    color: 'var(--danger)', fontSize: '13px',
                  }}>
                    {error}
                  </div>
                )}

                {/* Name + Email row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <Input
                    label="Your name"
                    type="text"
                    placeholder="Jane Doe"
                    value={form.name}
                    onChange={set('name')}
                    required
                  />
                  <Input
                    label="Email address"
                    type="email"
                    placeholder="jane@example.com"
                    value={form.email}
                    onChange={set('email')}
                    required
                  />
                </div>

                {/* Subject */}
                <div>
                  <label style={{
                    display: 'block', fontSize: '13px', fontWeight: 500,
                    color: 'var(--text-2)', marginBottom: '6px',
                  }}>
                    Subject
                  </label>
                  <select
                    value={form.subject}
                    onChange={set('subject')}
                    style={{
                      width: '100%', padding: '9px 12px',
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--text)', fontSize: '14px',
                      outline: 'none', cursor: 'pointer',
                      appearance: 'auto',
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = 'var(--brand)'}
                    onBlur={(e)  => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.value} value={s.value}>{s.value}</option>
                    ))}
                  </select>
                </div>

                {/* Message */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)' }}>
                      Message
                    </label>
                    <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>
                      {form.message.length} / 5000
                    </span>
                  </div>
                  <textarea
                    value={form.message}
                    onChange={set('message')}
                    placeholder="Describe your question, idea, or feedback in detail…"
                    required
                    rows={6}
                    maxLength={5000}
                    style={{
                      width: '100%', padding: '10px 12px',
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--text)', fontSize: '14px',
                      resize: 'vertical', outline: 'none',
                      fontFamily: 'inherit', lineHeight: 1.6,
                      boxSizing: 'border-box',
                      transition: 'border-color 150ms',
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = 'var(--brand)'}
                    onBlur={(e)  => e.currentTarget.style.borderColor = 'var(--border)'}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={loading}
                  style={{ justifyContent: 'center', width: '100%' }}
                >
                  <Send size={15} /> Send message
                </Button>

              </form>
            )}
          </div>

        </div>
      </div>
    </>
  )
}
