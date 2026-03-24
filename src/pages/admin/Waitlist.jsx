import React, { useState, useEffect, useCallback } from 'react'
import { Helmet } from 'react-helmet-async'
import { Search, ChevronLeft, ChevronRight, Download } from 'lucide-react'
import api from '@/lib/axios'

export default function AdminWaitlist() {
  const [users, setUsers] = useState([])
  const [meta, setMeta] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams({ page })
    if (search.trim()) params.set('search', search.trim())
    api.get(`/api/admin/waitlist?${params}`)
      .then((r) => { setUsers(r.data.data); setMeta(r.data) })
      .finally(() => setLoading(false))
  }, [page, search])

  useEffect(() => {
    const t = setTimeout(fetch, search ? 350 : 0)
    return () => clearTimeout(t)
  }, [fetch])

  useEffect(() => { setPage(1) }, [search])

  const exportCsv = () => {
    const rows = [['S.No', 'Name', 'Email', 'Role', 'Joined Waitlist']]
    users.forEach((u, i) => {
      rows.push([
        (meta?.current_page - 1) * (meta?.per_page || 30) + i + 1,
        u.name,
        u.email,
        u.role,
        new Date(u.waitlist_joined_at).toLocaleDateString('en-IN'),
      ])
    })
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'waitlist.csv'
    a.click()
  }

  return (
    <>
      <Helmet><title>Waitlist — Admin | GetFeedio</title></Helmet>

      <div>
        <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Waitlist</h1>
            {meta && (
              <p style={{ fontSize: '13px', color: 'var(--text-3)', marginTop: '4px' }}>
                {meta.total} {meta.total === 1 ? 'user' : 'users'} on the waitlist
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{
                position: 'absolute', left: '10px', top: '50%',
                transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none',
              }} />
              <input
                type="text"
                placeholder="Search name or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: '220px', background: 'var(--surface-2)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                  padding: '8px 12px 8px 32px', color: 'var(--text)', fontSize: '13px', outline: 'none',
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              />
            </div>

            {/* Export */}
            <button
              onClick={exportCsv}
              disabled={users.length === 0}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'transparent',
                color: 'var(--text-2)', fontSize: '13px', cursor: 'pointer',
                opacity: users.length === 0 ? 0.4 : 1,
              }}
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        }}>
          {loading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-3)' }}>Loading…</div>
          ) : users.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-3)' }}>
              {search ? 'No results found.' : 'No one on the waitlist yet.'}
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['#', 'Name', 'Email', 'Role', 'Joined Waitlist'].map((h) => (
                    <th key={h} style={{
                      padding: '12px 16px', textAlign: 'left',
                      fontSize: '12px', fontWeight: 600,
                      color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.04em',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user, idx) => {
                  const sno = (meta?.current_page - 1) * (meta?.per_page || 30) + idx + 1
                  return (
                    <tr key={user.id}
                      style={{ borderBottom: '1px solid var(--border)' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-3)' }}>{sno}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {user.avatar_url ? (
                            <img src={user.avatar_url} alt={user.name} referrerPolicy="no-referrer"
                              style={{ width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0 }} />
                          ) : (
                            <div style={{
                              width: '32px', height: '32px', borderRadius: '50%',
                              background: 'var(--brand)', display: 'flex',
                              alignItems: 'center', justifyContent: 'center',
                              fontSize: '13px', fontWeight: 700, color: '#fff', flexShrink: 0,
                            }}>
                              {user.name?.[0]?.toUpperCase() || 'U'}
                            </div>
                          )}
                          <span style={{ fontWeight: 500 }}>{user.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px', color: 'var(--text-2)' }}>{user.email}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{
                          padding: '3px 8px', borderRadius: '10px', fontSize: '12px', fontWeight: 600,
                          textTransform: 'capitalize',
                          background: user.role === 'pro' ? 'rgba(147,51,234,0.1)' : user.role === 'admin' ? 'var(--danger-bg)' : 'var(--surface-2)',
                          color: user.role === 'pro' ? '#9333ea' : user.role === 'admin' ? 'var(--danger)' : 'var(--text-2)',
                        }}>{user.role}</span>
                      </td>
                      <td style={{ padding: '14px 16px', color: 'var(--text-3)', fontSize: '13px' }}>
                        {new Date(user.waitlist_joined_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {meta && meta.last_page > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>
              Page {meta.current_page} of {meta.last_page}
            </span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <PageBtn disabled={meta.current_page === 1} onClick={() => setPage(page - 1)} icon={<ChevronLeft size={16} />} />
              {Array.from({ length: Math.min(meta.last_page, 7) }, (_, i) => i + 1).map((p) => (
                <PageBtn key={p} label={p} active={p === meta.current_page} onClick={() => setPage(p)} />
              ))}
              <PageBtn disabled={meta.current_page === meta.last_page} onClick={() => setPage(page + 1)} icon={<ChevronRight size={16} />} />
            </div>
          </div>
        )}
      </div>
    </>
  )
}

function PageBtn({ label, icon, active, disabled, onClick }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      minWidth: '32px', height: '32px', padding: '0 8px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      borderRadius: 'var(--radius)', fontSize: '13px',
      border: '1px solid var(--border)',
      background: active ? 'var(--brand)' : 'transparent',
      color: active ? '#fff' : disabled ? 'var(--text-3)' : 'var(--text)',
      cursor: disabled ? 'not-allowed' : 'pointer',
    }}>
      {icon || label}
    </button>
  )
}
