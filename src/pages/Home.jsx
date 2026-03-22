import React from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowRight, Zap, Shield, Globe, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ToolCard } from '@/components/tools/ToolCard'
import { TOOLS, CATEGORIES } from '@/lib/constants'
import useSettingsStore from '@/store/settingsStore'

const FEATURED = TOOLS.slice(0, 12)

export default function Home() {
  const { guestDailyLimit, freeDailyLimit } = useSettingsStore()
  return (
    <>
      <Helmet>
        <title>GetFeedio Tools — Free Online Tools for Everyone</title>
        <meta name="description" content="115+ free online tools for text, developers, and calculators. No signup required. Word counter, JSON formatter, QR code generator, and more." />
        <link rel="canonical" href="https://getfeedio.com/" />
      </Helmet>

      <div className="page-content">

        {/* ── Hero ───────────────────────────────────────────── */}
        <section style={{
          paddingTop: 'clamp(48px, 8vw, 100px)',
          paddingBottom: 'clamp(56px, 8vw, 100px)',
          textAlign: 'center',
        }}>
          <div className="container" style={{ maxWidth: '820px' }}>

            {/* Badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '7px',
              background: 'var(--brand-dim)',
              color: 'var(--brand)',
              border: '1px solid rgba(66,133,244,0.3)',
              padding: '7px 16px', borderRadius: '24px',
              fontSize: '13px', fontWeight: 600, marginBottom: '32px',
              letterSpacing: '0.01em',
            }}>
              <Sparkles size={13} /> 115+ free tools — no account needed
            </div>

            {/* H1 */}
            <h1 style={{
              fontSize: 'clamp(40px, 7vw, 72px)',
              fontWeight: 800,
              lineHeight: 1.08,
              marginBottom: '24px',
              letterSpacing: '-0.03em',
              background: 'linear-gradient(135deg, var(--text) 40%, var(--text-2) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              Free online tools<br />
              <span style={{
                background: 'linear-gradient(135deg, #1a56db 0%, #3b82f6 50%, #60a5fa 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                for everyone.
              </span>
            </h1>

            {/* Subtext */}
            <p style={{
              fontSize: 'clamp(17px, 2.2vw, 20px)',
              color: 'var(--text-2)',
              lineHeight: 1.65,
              marginBottom: '40px',
              maxWidth: '580px',
              margin: '0 auto 40px',
            }}>
              Text utilities, developer tools, and calculators —
              all free, all instant, right in your browser.
            </p>

            {/* CTAs */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="primary" size="lg"
                as={Link} to="/tools"
                style={{
                  padding: '13px 28px', fontSize: '15px',
                  borderRadius: '12px',
                  boxShadow: '0 0 0 1px rgba(66,133,244,0.5), 0 4px 20px rgba(66,133,244,0.25)',
                }}
              >
                Browse all tools <ArrowRight size={17} />
              </Button>
              <Button
                variant="ghost" size="lg"
                as={Link} to="/login"
                style={{ padding: '13px 28px', fontSize: '15px', borderRadius: '12px' }}
              >
                Sign in free
              </Button>
            </div>

            {/* Trust pills */}
            <div style={{
              marginTop: '24px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: '6px', flexWrap: 'wrap',
              fontSize: '13px', color: 'var(--text-3)',
            }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '4px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: '20px', padding: '4px 12px',
              }}>
                <Zap size={11} style={{ color: 'var(--brand)' }} /> {guestDailyLimit ?? 5} uses/day free
              </span>
              <span style={{ color: 'var(--border-2)' }}>·</span>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '4px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: '20px', padding: '4px 12px',
              }}>
                {freeDailyLimit ?? 20}/day with free sign-in
              </span>
              <span style={{ color: 'var(--border-2)' }}>·</span>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '4px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: '20px', padding: '4px 12px',
              }}>
                <Shield size={11} style={{ color: 'var(--success)' }} /> Private — runs in browser
              </span>
            </div>
          </div>
        </section>

        {/* ── Popular tools ─────────────────────────────────── */}
        <section style={{ paddingBottom: 'clamp(48px, 6vw, 80px)' }}>
          <div className="container">
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: '20px', flexWrap: 'wrap', gap: '10px',
            }}>
              <h2 style={{ fontSize: 'clamp(18px, 2.5vw, 22px)' }}>Popular tools</h2>
              <Link to="/tools" style={{
                color: 'var(--brand)', fontSize: '14px', fontWeight: 500,
                display: 'flex', alignItems: 'center', gap: '4px',
              }}>
                View all 115+ <ArrowRight size={14} />
              </Link>
            </div>
            <div className="tools-grid">
              {FEATURED.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}
            </div>
          </div>
        </section>

        {/* ── Categories with tools ─────────────────────────── */}
        <section style={{ paddingBottom: 'clamp(48px, 6vw, 80px)' }}>
          <div className="container">
            <h2 style={{ fontSize: 'clamp(18px, 2.5vw, 22px)', marginBottom: '32px' }}>
              Browse by category
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
              {Object.entries(CATEGORIES).map(([key, cat]) => {
                const catTools = TOOLS.filter(t => t.category === key)
                const preview = catTools.slice(0, 4)
                return (
                  <div key={key}>
                    {/* Category header */}
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      marginBottom: '14px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '10px', height: '10px', borderRadius: '50%',
                          background: cat.color, flexShrink: 0,
                        }} />
                        <span style={{ fontWeight: 700, fontSize: '16px', color: 'var(--text)' }}>
                          {cat.label}
                        </span>
                        <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>
                          {catTools.length} tools
                        </span>
                      </div>
                      <Link
                        to={`/tools?cat=${key}`}
                        style={{
                          fontSize: '13px', color: cat.color, fontWeight: 500,
                          display: 'flex', alignItems: 'center', gap: '4px',
                          textDecoration: 'none',
                        }}
                      >
                        View all <ArrowRight size={13} />
                      </Link>
                    </div>

                    {/* 4 tool cards + view more */}
                    <div style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-lg)',
                      overflow: 'hidden',
                    }}>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        borderBottom: catTools.length > 4 ? '1px solid var(--border)' : 'none',
                      }}>
                        {preview.map((tool, i) => (
                          <Link
                            key={tool.slug}
                            to={`/tools/${tool.slug}`}
                            style={{ textDecoration: 'none' }}
                          >
                            <div
                              style={{
                                padding: '18px 16px',
                                borderRight: i < 3 ? '1px solid var(--border)' : 'none',
                                borderTop: `3px solid ${cat.color}`,
                                height: '100%',
                                boxSizing: 'border-box',
                                transition: 'background 150ms',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '6px',
                              }}
                              onMouseEnter={e => e.currentTarget.style.background = `${cat.color}08`}
                              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            >
                              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>
                                {tool.name}
                              </div>
                              <div style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: 1.5 }}>
                                {tool.description.length > 65 ? tool.description.slice(0, 65) + '…' : tool.description}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>

                      {/* View more tools */}
                      {catTools.length > 4 && (
                        <Link
                          to={`/tools?cat=${key}`}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            gap: '6px', padding: '11px',
                            fontSize: '13px', fontWeight: 500,
                            color: cat.color, textDecoration: 'none',
                            background: `${cat.color}06`,
                            transition: 'background 150ms',
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = `${cat.color}12`}
                          onMouseLeave={e => e.currentTarget.style.background = `${cat.color}06`}
                        >
                          View {catTools.length - 4} more {cat.label} <ArrowRight size={13} />
                        </Link>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* ── Why GetFeedio ────────────────────────────────── */}
        <section style={{ paddingBottom: 'clamp(48px, 6vw, 80px)' }}>
          <div className="container">
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: '16px',
            }}>
              {[
                {
                  icon: <Zap size={20} />,
                  color: 'var(--brand)',
                  colorBg: 'var(--brand-dim)',
                  title: 'Instant results',
                  desc: 'All tools run entirely in your browser. No servers, no waiting, no lag.',
                },
                {
                  icon: <Shield size={20} />,
                  color: 'var(--success)',
                  colorBg: 'var(--success-bg)',
                  title: 'Private by design',
                  desc: "Your data never leaves your device. We don't see or store your inputs.",
                },
                {
                  icon: <Globe size={20} />,
                  color: 'var(--warning)',
                  colorBg: 'var(--warning-bg)',
                  title: 'Always free',
                  desc: `${guestDailyLimit ?? 5} free uses/day without an account. Sign in with Google for ${freeDailyLimit ?? 20} free uses/day.`,
                },
              ].map((f) => (
                <div key={f.title} style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '26px',
                }}>
                  <div style={{
                    width: '44px', height: '44px',
                    borderRadius: 'var(--radius)',
                    background: f.colorBg,
                    color: f.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: '16px',
                  }}>
                    {f.icon}
                  </div>
                  <h3 style={{ fontSize: '16px', marginBottom: '8px' }}>{f.title}</h3>
                  <p style={{ fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>
    </>
  )
}
