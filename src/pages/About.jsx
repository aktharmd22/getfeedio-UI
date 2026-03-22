import React from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Zap, Shield, Globe, Users, ArrowRight, Code2, Heart } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const STATS = [
  { value: '115+', label: 'Free Tools' },
  { value: '100%', label: 'Browser-based' },
  { value: '0', label: 'Signup required' },
  { value: '6', label: 'Categories' },
]

const VALUES = [
  {
    icon: <Zap size={22} />,
    color: 'var(--brand)',
    bg: 'var(--brand-dim)',
    title: 'Speed first',
    desc: 'Every tool runs in your browser with zero server round-trips. Results appear before you finish typing.',
  },
  {
    icon: <Shield size={22} />,
    color: '#22c55e',
    bg: 'rgba(34,197,94,0.1)',
    title: 'Privacy by design',
    desc: "Your data never leaves your device. We don't see, log, or store anything you type into our tools.",
  },
  {
    icon: <Globe size={22} />,
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.1)',
    title: 'Always free',
    desc: 'The core toolset is and will always be free. No paywalls for basic features, no dark patterns.',
  },
  {
    icon: <Heart size={22} />,
    color: '#ec4899',
    bg: 'rgba(236,72,153,0.1)',
    title: 'Built for India',
    desc: 'We built India-specific tools — IFSC lookup, GST calculator, Income Tax comparator — because we use them too.',
  },
]

export default function About() {
  return (
    <>
      <Helmet>
        <title>About GetFeedio — Free Online Tools Built for Everyone</title>
        <meta name="description" content="GetFeedio is a collection of 115+ free browser-based tools for developers, students, and professionals. No account required. 100% private." />
        <link rel="canonical" href="https://getfeedio.com/about" />
      </Helmet>

      <div className="page-content">
        <div className="container" style={{ maxWidth: '860px' }}>

          {/* Hero */}
          <section style={{ textAlign: 'center', paddingBottom: 'clamp(48px,6vw,80px)' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '7px',
              background: 'var(--brand-dim)', color: 'var(--brand)',
              border: '1px solid rgba(66,133,244,0.3)',
              padding: '6px 16px', borderRadius: '24px',
              fontSize: '13px', fontWeight: 600, marginBottom: '24px',
            }}>
              <Code2 size={13} /> About GetFeedio
            </div>
            <h1 style={{ fontSize: 'clamp(32px,6vw,56px)', fontWeight: 800, lineHeight: 1.1, marginBottom: '20px', letterSpacing: '-0.03em' }}>
              Tools that work for<br />
              <span style={{
                background: 'linear-gradient(135deg, #1a56db 0%, #3b82f6 50%, #60a5fa 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>everyone, everywhere.</span>
            </h1>
            <p style={{ fontSize: 'clamp(16px,2vw,19px)', color: 'var(--text-2)', lineHeight: 1.7, maxWidth: '600px', margin: '0 auto 32px' }}>
              GetFeedio is a growing collection of free, instant, browser-based tools for developers, students, finance professionals, and curious people everywhere.
            </p>
          </section>

          {/* Stats */}
          <section style={{ paddingBottom: 'clamp(48px,6vw,80px)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px,1fr))', gap: '12px' }}>
              {STATS.map((s) => (
                <div key={s.label} style={{
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', padding: '24px', textAlign: 'center',
                }}>
                  <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--brand)', fontFamily: 'var(--font-mono)' }}>{s.value}</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-3)', marginTop: '4px' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Story */}
          <section style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)', padding: 'clamp(24px,4vw,48px)',
            marginBottom: 'clamp(48px,6vw,80px)',
          }}>
            <h2 style={{ fontSize: 'clamp(20px,3vw,28px)', fontWeight: 700, marginBottom: '16px' }}>
              Why we built this
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: 'var(--text-2)', fontSize: '16px', lineHeight: 1.75 }}>
              <p>
                We got tired of the same story: open a browser, search for "JSON formatter online," get a slow website full of ads, wonder if your JSON is being logged somewhere, and move on. Then repeat for the next tool.
              </p>
              <p>
                GetFeedio started as a personal collection of utilities we actually used every day — a word counter, a Base64 encoder, a GST calculator. The rule was simple: if it can run in the browser, it should run in the browser. No server calls for data you type. No accounts for basic features.
              </p>
              <p>
                We expanded with India-specific tools because we're Indian developers who needed IFSC lookups, income tax comparisons, and EMI calculators that weren't buried in bank websites. We added image tools because everyone needs them and the alternatives feel bloated.
              </p>
              <p>
                Today GetFeedio has 115+ tools across 6 categories, and we're adding more every month. The commitment stays the same: fast, private, free.
              </p>
            </div>
          </section>

          {/* Values */}
          <section style={{ paddingBottom: 'clamp(48px,6vw,80px)' }}>
            <h2 style={{ fontSize: 'clamp(20px,3vw,28px)', fontWeight: 700, marginBottom: '24px' }}>
              Our principles
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '16px' }}>
              {VALUES.map((v) => (
                <div key={v.title} style={{
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', padding: '24px',
                }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: 'var(--radius)',
                    background: v.bg, color: v.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: '14px',
                  }}>
                    {v.icon}
                  </div>
                  <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '8px' }}>{v.title}</h3>
                  <p style={{ fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.65, margin: 0 }}>{v.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Team / CTA */}
          <section style={{
            background: 'linear-gradient(135deg, var(--brand-dim) 0%, rgba(168,85,247,0.06) 100%)',
            border: '1px solid rgba(46,126,239,0.2)',
            borderRadius: 'var(--radius-xl)', padding: 'clamp(24px,4vw,48px)',
            textAlign: 'center',
          }}>
            <div style={{
              width: '48px', height: '48px', borderRadius: '50%',
              background: 'var(--brand)', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <Users size={22} />
            </div>
            <h2 style={{ fontSize: 'clamp(18px,2.5vw,24px)', fontWeight: 700, marginBottom: '10px' }}>
              Built by developers, for everyone
            </h2>
            <p style={{ color: 'var(--text-2)', fontSize: '15px', lineHeight: 1.7, maxWidth: '480px', margin: '0 auto 24px' }}>
              We're a small team based in India. If you have a tool request, found a bug, or just want to say hi — we'd love to hear from you.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button variant="primary" as={Link} to="/tools" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                Explore tools <ArrowRight size={15} />
              </Button>
              <Button variant="ghost" as={Link} to="/blog" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                Read our blog
              </Button>
            </div>
          </section>

        </div>
      </div>
    </>
  )
}
