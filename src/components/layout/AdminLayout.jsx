import React, { useState } from 'react'
import { Link, useLocation, Navigate } from 'react-router-dom'
import { LayoutDashboard, Settings, Users, BarChart2, FileText, CreditCard, Menu, X, ListChecks } from 'lucide-react'
import useAuthStore from '@/store/authStore'

const NAV = [
  { to: '/admin', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
  { to: '/admin/tool-stats', icon: <BarChart2 size={16} />, label: 'Tool Stats' },
  { to: '/admin/users', icon: <Users size={16} />, label: 'Users' },
  { to: '/admin/blog', icon: <FileText size={16} />, label: 'Blog' },
  { to: '/admin/plans', icon: <CreditCard size={16} />, label: 'Plans' },
  { to: '/admin/waitlist', icon: <ListChecks size={16} />, label: 'Waitlist' },
  { to: '/admin/settings', icon: <Settings size={16} />, label: 'Settings' },
]

export default function AdminLayout({ children }) {
  const { user } = useAuthStore()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return (
    <div style={{
      display: 'flex', minHeight: '100vh',
      paddingTop: 'var(--header-h)',
    }}>
      {/* Sidebar — desktop */}
      <aside className="hide-mobile" style={{
        width: '220px', flexShrink: 0,
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
        position: 'fixed', top: 'var(--header-h)', bottom: 0,
        overflowY: 'auto',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ padding: '20px 12px' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-3)',
            textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px', padding: '0 8px' }}>
            Admin
          </div>
          {NAV.map((item) => (
            <SideNavItem key={item.to} {...item} active={location.pathname === item.to} />
          ))}
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="show-mobile" style={{
        display: 'none',
        position: 'fixed', top: 'var(--header-h)', left: 0, right: 0, zIndex: 80,
        background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        padding: '10px 16px',
      }}>
        <button onClick={() => setMobileOpen(!mobileOpen)} style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'transparent', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', padding: '8px 12px',
          color: 'var(--text)', cursor: 'pointer', fontSize: '14px',
        }}>
          {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          Admin menu
        </button>

        {mobileOpen && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, right: 0,
            background: 'var(--surface)', borderBottom: '1px solid var(--border)',
            padding: '8px 12px',
          }}>
            {NAV.map((item) => (
              <SideNavItem
                key={item.to} {...item}
                active={location.pathname === item.to}
                onClick={() => setMobileOpen(false)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Main content */}
      <main style={{
        flex: 1,
        marginLeft: 'clamp(0px, 220px, 220px)',
        padding: 'clamp(16px, 3vw, 32px)',
      }}>
        {/* Extra padding for mobile menu bar */}
        <div className="show-mobile" style={{ height: '52px' }} />
        {children}
      </main>
    </div>
  )
}

function SideNavItem({ to, icon, label, active, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: '9px',
        padding: '9px 10px', borderRadius: 'var(--radius)',
        color: active ? 'var(--brand)' : 'var(--text-2)',
        background: active ? 'var(--brand-dim)' : 'transparent',
        fontSize: '14px', fontWeight: 500,
        transition: 'all 150ms ease',
        marginBottom: '2px',
        textDecoration: 'none',
      }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = 'var(--surface-2)' }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent' }}
    >
      {icon} {label}
    </Link>
  )
}
