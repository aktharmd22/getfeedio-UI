import React from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, Navigate } from 'react-router-dom'
import { Zap, ArrowRight, User, Calendar } from 'lucide-react'
import useAuthStore from '@/store/authStore'
import useUsageStore from '@/store/usageStore'
import { TOOLS } from '@/lib/constants'

export default function Dashboard() {
  const { user } = useAuthStore()
  const { todayCount, limit, tier } = useUsageStore()

  if (!user) return <Navigate to="/login" replace />

  const usagePct = limit > 0 ? Math.min((todayCount / limit) * 100, 100) : 0
  const usageColor = usagePct >= 90 ? 'var(--danger)' : usagePct >= 60 ? '#f59e0b' : 'var(--brand)'

  return (
    <>
      <Helmet><title>Dashboard — GetFeedio</title></Helmet>

      <div className="page-content">
        <div className="container" style={{ maxWidth: '860px' }}>

          {/* Welcome */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: 'clamp(22px, 4vw, 32px)', marginBottom: '6px' }}>
              Welcome back, {user.name?.split(' ')[0]} 👋
            </h1>
            <p style={{ color: 'var(--text-2)', fontSize: '15px' }}>
              Here's your usage summary for today.
            </p>
          </div>

          {/* Stats row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px', marginBottom: '32px',
          }}>
            {/* Usage card */}
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <Zap size={16} style={{ color: usageColor }} />
                <span style={{ fontSize: '13px', color: 'var(--text-2)', fontWeight: 500 }}>Today's usage</span>
              </div>
              <div style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '10px' }}>
                {todayCount} <span style={{ fontSize: '16px', color: 'var(--text-3)', fontWeight: 400 }}>/ {limit === 9999 ? '∞' : limit}</span>
              </div>
              <div style={{ height: '6px', background: 'var(--surface-3)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', background: usageColor,
                  width: `${limit === 9999 ? 0 : usagePct}%`,
                  borderRadius: '3px', transition: 'width 600ms ease',
                }} />
              </div>
              {limit !== 9999 && (
                <p style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '8px' }}>
                  {limit - todayCount > 0 ? `${limit - todayCount} uses remaining` : 'Daily limit reached'}
                </p>
              )}
            </div>

            {/* Account card */}
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <User size={16} style={{ color: 'var(--brand)' }} />
                <span style={{ fontSize: '13px', color: 'var(--text-2)', fontWeight: 500 }}>Account</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.name} referrerPolicy="no-referrer"
                    style={{ width: '36px', height: '36px', borderRadius: '50%' }} />
                ) : (
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '50%',
                    background: 'var(--brand)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    fontSize: '14px', fontWeight: 700, color: '#fff',
                  }}>
                    {user.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                )}
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 500 }}>{user.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{user.email}</div>
                </div>
              </div>
              <PlanBadge tier={tier} />
            </div>

            {/* Member since */}
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <Calendar size={16} style={{ color: 'var(--brand)' }} />
                <span style={{ fontSize: '13px', color: 'var(--text-2)', fontWeight: 500 }}>Member since</span>
              </div>
              <div style={{ fontSize: '18px', fontWeight: 600, fontFamily: 'var(--font-display)' }}>
                {user.created_at
                  ? new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
                  : '—'}
              </div>
            </div>
          </div>

          {/* Tools CTA */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Quick access</h2>
              <Link to="/tools" style={{
                fontSize: '13px', color: 'var(--brand)',
                display: 'flex', alignItems: 'center', gap: '4px',
              }}>
                All tools <ArrowRight size={13} />
              </Link>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '10px',
            }}>
              {TOOLS.slice(0, 6).map((tool) => (
                <Link
                  key={tool.slug}
                  to={`/tools/${tool.slug}`}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '10px 12px', borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)',
                    background: 'var(--surface-2)',
                    color: 'var(--text)', fontSize: '13px', fontWeight: 500,
                    transition: 'all 150ms ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--brand)'
                    e.currentTarget.style.background = 'var(--brand-dim)'
                    e.currentTarget.style.color = 'var(--brand)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border)'
                    e.currentTarget.style.background = 'var(--surface-2)'
                    e.currentTarget.style.color = 'var(--text)'
                  }}
                >
                  <span style={{ fontSize: '16px' }}>{tool.icon}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {tool.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </div>
    </>
  )
}

function PlanBadge({ tier }) {
  const map = {
    admin: { label: 'Admin', color: 'var(--danger)', bg: 'var(--danger-bg)' },
    pro:   { label: 'Pro',   color: '#9333ea',        bg: 'rgba(147,51,234,0.1)' },
    free:  { label: 'Free',  color: 'var(--brand)',   bg: 'var(--brand-dim)' },
    guest: { label: 'Guest', color: 'var(--text-3)',  bg: 'var(--surface-3)' },
  }
  const cfg = map[tier] || map.free
  return (
    <span style={{
      display: 'inline-block', padding: '3px 10px',
      borderRadius: '10px', background: cfg.bg, color: cfg.color,
      fontSize: '12px', fontWeight: 600,
    }}>
      {cfg.label} plan
    </span>
  )
}
