import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, X, ChevronDown, LayoutDashboard, LogOut, Sun, Moon } from 'lucide-react'
import { UsageMeter } from '@/components/ui/UsageMeter'
import { Button } from '@/components/ui/Button'
import api from '@/lib/axios'
import useAuthStore from '@/store/authStore'
import useUsageStore from '@/store/usageStore'
import useThemeStore from '@/store/themeStore'
import useSettingsStore from '@/store/settingsStore'

export default function Header() {
  const { user, clearAuth } = useAuthStore()
  const { todayCount, limit, tier } = useUsageStore()
  const { theme, toggle } = useThemeStore()
  const { logoUrl, siteName } = useSettingsStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)
  const navigate = useNavigate()
  const dropRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => {
    try {
      await api.post('/api/logout')
    } catch { /* ignore */ }
    clearAuth()
    setDropOpen(false)
    navigate('/')
  }

  return (
    <>
      <header className="site-header">
        <div className="container" style={{
          height: '100%', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', gap: '16px',
        }}>
          {/* Logo */}
          <Link to="/" style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
            <LogoImage url={logoUrl} name={siteName} height="40px" />
          </Link>

          {/* Desktop nav — centered */}
          <nav className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1, justifyContent: 'center' }}>
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/tools" className="nav-link">Tools</Link>
            <Link to="/blog" className="nav-link">Blog</Link>
            <Link to="/about" className="nav-link">About</Link>
            <Link to="/pricing" className="nav-link">Pricing</Link>
            <Link to="/contact" className="nav-link">Contact</Link>
          </nav>

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Usage meter — show when we have data */}
            {(tier === 'guest' || user) && (
              <div className="hide-mobile">
                <UsageMeter todayCount={todayCount} limit={limit} tier={tier} />
              </div>
            )}

            {/* Theme toggle */}
            <button
              onClick={toggle}
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: '36px', height: '36px',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)',
                background: 'transparent',
                color: 'var(--text-2)',
                cursor: 'pointer',
                transition: 'all 150ms ease',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--surface-2)'
                e.currentTarget.style.color = 'var(--text)'
                e.currentTarget.style.borderColor = 'var(--border-2)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent'
                e.currentTarget.style.color = 'var(--text-2)'
                e.currentTarget.style.borderColor = 'var(--border)'
              }}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {/* Auth */}
            {!user ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/login')}
              >
                Sign in
              </Button>
            ) : (
              <div ref={dropRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setDropOpen(!dropOpen)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    background: 'transparent', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', padding: '6px 10px',
                    color: 'var(--text)', cursor: 'pointer',
                    transition: 'border-color 150ms ease',
                  }}
                >
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.name} referrerPolicy="no-referrer"
                      style={{ width: '22px', height: '22px', borderRadius: '50%' }} />
                  ) : (
                    <div style={{
                      width: '22px', height: '22px', borderRadius: '50%',
                      background: 'var(--brand)', display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      fontSize: '11px', fontWeight: 700, color: '#fff',
                    }}>
                      {user.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                  <span className="hide-mobile" style={{ fontSize: '14px' }}>
                    {user.name?.split(' ')[0]}
                  </span>
                  <ChevronDown size={14} style={{ color: 'var(--text-3)' }} />
                </button>

                {dropOpen && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)', padding: '6px',
                    minWidth: '180px', zIndex: 110,
                    animation: 'fadeIn 150ms ease',
                  }}>
                    <DropItem icon={<LayoutDashboard size={14} />} label="Dashboard"
                      onClick={() => { navigate('/dashboard'); setDropOpen(false) }} />
                    {user.role === 'admin' && (
                      <DropItem icon={null} label="Admin Panel"
                        onClick={() => { navigate('/admin'); setDropOpen(false) }} />
                    )}
                    <div style={{ height: '1px', background: 'var(--border)', margin: '4px 0' }} />
                    <DropItem icon={<LogOut size={14} />} label="Sign out"
                      onClick={handleLogout} danger />
                  </div>
                )}
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className="show-mobile"
              onClick={() => setMenuOpen(!menuOpen)}
              style={{
                background: 'transparent', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '8px', color: 'var(--text)',
                cursor: 'pointer', display: 'none',
              }}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {menuOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 90,
            background: 'rgba(0,0,0,0.5)',
          }}
          onClick={() => setMenuOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mobile-drawer"
            style={{
              position: 'fixed', top: 'var(--header-h)', left: 0, right: 0,
              padding: '16px',
              animation: 'fadeIn 150ms ease',
            }}
          >
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <MobileNavItem to="/" onClick={() => setMenuOpen(false)}>Home</MobileNavItem>
              <MobileNavItem to="/tools" onClick={() => setMenuOpen(false)}>Tools</MobileNavItem>
              <MobileNavItem to="/blog" onClick={() => setMenuOpen(false)}>Blog</MobileNavItem>
              <MobileNavItem to="/about" onClick={() => setMenuOpen(false)}>About</MobileNavItem>
              <MobileNavItem to="/pricing" onClick={() => setMenuOpen(false)}>Pricing</MobileNavItem>
              <MobileNavItem to="/contact" onClick={() => setMenuOpen(false)}>Contact</MobileNavItem>
              {user && (
                <MobileNavItem to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</MobileNavItem>
              )}
              {user?.role === 'admin' && (
                <MobileNavItem to="/admin" onClick={() => setMenuOpen(false)}>Admin Panel</MobileNavItem>
              )}
            </nav>

            <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
              {/* Theme + usage row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <UsageMeter todayCount={todayCount} limit={limit} tier={tier} />
                <button
                  onClick={toggle}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '6px 12px', borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)', background: 'var(--surface-2)',
                    color: 'var(--text-2)', fontSize: '13px', cursor: 'pointer',
                  }}
                >
                  {theme === 'light' ? <><Moon size={14} /> Dark</> : <><Sun size={14} /> Light</>}
                </button>
              </div>

              {!user ? (
                <Button
                  variant="primary"
                  size="md"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => { navigate('/login'); setMenuOpen(false) }}
                >
                  Sign in with Google
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="md"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => { handleLogout(); setMenuOpen(false) }}
                >
                  Sign out
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function DropItem({ icon, label, onClick, danger = false }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: '8px',
        padding: '8px 10px', borderRadius: 'var(--radius)',
        background: 'transparent', border: 'none',
        color: danger ? 'var(--danger)' : 'var(--text)',
        fontSize: '14px', cursor: 'pointer',
        transition: 'background 150ms ease',
        textAlign: 'left',
      }}
      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
    >
      {icon}
      {label}
    </button>
  )
}

function LogoImage({ url, name, height }) {
  const [failed, setFailed] = useState(false)

  // Reset failed state when URL changes so new URL gets a fresh attempt
  useEffect(() => { setFailed(false) }, [url])

  if (!url || failed) {
    return (
      <span style={{
        fontFamily: 'var(--font-display)', fontWeight: 700,
        fontSize: '18px', color: 'var(--text)',
      }}>
        <span style={{ color: 'var(--text)' }}>Get</span>
        <span style={{ color: 'var(--brand)' }}>Feedio</span>
      </span>
    )
  }

  return (
    <img
      key={url}
      src={url}
      alt={name || 'GetFeedio'}
      style={{ height, width: 'auto', display: 'block' }}
      onError={() => setFailed(true)}
    />
  )
}

function MobileNavItem({ to, onClick, children }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      style={{
        display: 'block', padding: '12px 14px',
        borderRadius: 'var(--radius)',
        color: 'var(--text)', fontSize: '15px', fontWeight: 500,
        transition: 'background 150ms ease',
      }}
      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
    >
      {children}
    </Link>
  )
}
