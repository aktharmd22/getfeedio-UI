import React, { useState, useEffect, useCallback } from 'react'
import { Helmet } from 'react-helmet-async'
import { Search, ChevronLeft, ChevronRight, Shield, User, Zap, Crown, Trash2, Settings } from 'lucide-react'
import api from '@/lib/axios'

const ROLE_CONFIG = {
  admin:  { label: 'Admin',  color: 'var(--danger)',  bg: 'var(--danger-bg)',  icon: <Shield size={12} /> },
  pro:    { label: 'Pro',    color: '#9333ea',         bg: 'rgba(147,51,234,0.1)', icon: <Crown size={12} /> },
  free:   { label: 'Free',   color: 'var(--brand)',   bg: 'var(--brand-dim)',  icon: <User size={12} /> },
  guest:  { label: 'Guest',  color: 'var(--text-3)',  bg: 'var(--surface-3)', icon: <Zap size={12} /> },
}

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [meta, setMeta] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [planModal, setPlanModal] = useState(null) // user object
  const [planRole, setPlanRole] = useState('pro')
  const [planExpiry, setPlanExpiry] = useState('1y')
  const [planSaving, setPlanSaving] = useState(false)

  const fetchUsers = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams({ page })
    if (search.trim()) params.set('search', search.trim())
    api.get(`/api/admin/users?${params}`)
      .then((r) => {
        setUsers(r.data.data)
        setMeta(r.data)
      })
      .finally(() => setLoading(false))
  }, [page, search])

  useEffect(() => {
    const t = setTimeout(fetchUsers, search ? 350 : 0)
    return () => clearTimeout(t)
  }, [fetchUsers])

  // Reset to page 1 when search changes
  useEffect(() => { setPage(1) }, [search])

  const handleDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    try {
      await api.delete(`/api/admin/users/${confirmDelete.id}`)
      setUsers((prev) => prev.filter((u) => u.id !== confirmDelete.id))
      setConfirmDelete(null)
    } catch {
      // ignore
    } finally {
      setDeleting(false)
    }
  }

  const handleRoleChange = async (userId, newRole) => {
    setUpdating(userId)
    try {
      const res = await api.put(`/api/admin/users/${userId}`, { role: newRole })
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, ...res.data.user } : u))
    } catch {
      // ignore
    } finally {
      setUpdating(null)
    }
  }

  const openPlanModal = (user) => {
    setPlanModal(user)
    setPlanRole(user.role === 'admin' ? 'pro' : user.role || 'pro')
    setPlanExpiry('1y')
  }

  const handleSavePlan = async () => {
    if (!planModal) return
    setPlanSaving(true)
    try {
      const expiryMap = {
        '1m': new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        '3m': new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
        '6m': new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
        '1y': new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
        'lifetime': null,
      }
      const payload = {
        role: planRole,
        plan_expires_at: planRole === 'pro' ? expiryMap[planExpiry] : null,
      }
      const res = await api.put(`/api/admin/users/${planModal.id}`, payload)
      setUsers((prev) => prev.map((u) => u.id === planModal.id ? { ...u, ...res.data.user } : u))
      setPlanModal(null)
    } catch {
      // ignore
    } finally {
      setPlanSaving(false)
    }
  }

  return (
    <>
      <Helmet><title>Users — Admin | GetFeedio</title></Helmet>

      {/* Set Plan Modal */}
      {planModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
        }} onClick={() => !planSaving && setPlanModal(null)}>
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '28px 24px',
            maxWidth: '420px', width: '100%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>Set Plan</div>
            <div style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '10px 14px',
              fontSize: '13px', marginBottom: '20px',
            }}>
              <strong>{planModal.name}</strong>
              <span style={{ color: 'var(--text-3)', marginLeft: '8px' }}>{planModal.email}</span>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '6px' }}>Role</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {['free', 'pro', 'guest'].map(r => (
                  <button key={r} onClick={() => setPlanRole(r)} style={{
                    flex: 1, padding: '8px', borderRadius: 'var(--radius)',
                    border: `1px solid ${planRole === r ? 'var(--brand)' : 'var(--border)'}`,
                    background: planRole === r ? 'var(--brand-dim)' : 'transparent',
                    color: planRole === r ? 'var(--brand)' : 'var(--text-2)',
                    fontSize: '13px', fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize',
                  }}>{r}</button>
                ))}
              </div>
            </div>

            {planRole === 'pro' && (
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '6px' }}>Duration</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {[['1m','1 Month'],['3m','3 Months'],['6m','6 Months'],['1y','1 Year'],['lifetime','Lifetime']].map(([val, label]) => (
                    <button key={val} onClick={() => setPlanExpiry(val)} style={{
                      padding: '7px 14px', borderRadius: 'var(--radius)',
                      border: `1px solid ${planExpiry === val ? 'var(--brand)' : 'var(--border)'}`,
                      background: planExpiry === val ? 'var(--brand-dim)' : 'transparent',
                      color: planExpiry === val ? 'var(--brand)' : 'var(--text-2)',
                      fontSize: '13px', fontWeight: planExpiry === val ? 600 : 400, cursor: 'pointer',
                    }}>{label}</button>
                  ))}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '6px' }}>
                  {planExpiry === 'lifetime' ? 'No expiry — access forever' :
                    `Expires: ${new Date(Date.now() + ({'1m':30,'3m':90,'6m':180,'1y':365}[planExpiry]) * 86400000).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}`}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button onClick={() => setPlanModal(null)} disabled={planSaving} style={{
                padding: '8px 16px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'transparent',
                color: 'var(--text-2)', fontSize: '13px', cursor: 'pointer',
              }}>Cancel</button>
              <button onClick={handleSavePlan} disabled={planSaving} style={{
                padding: '8px 20px', borderRadius: 'var(--radius)',
                border: 'none', background: 'var(--brand)',
                color: '#fff', fontSize: '13px', fontWeight: 600,
                cursor: planSaving ? 'not-allowed' : 'pointer',
                opacity: planSaving ? 0.7 : 1,
              }}>{planSaving ? 'Saving…' : 'Save Plan'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm dialog */}
      {confirmDelete && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '16px',
        }} onClick={() => !deleting && setConfirmDelete(null)}>
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '28px 24px',
            maxWidth: '400px', width: '100%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '50%',
                background: 'var(--danger-bg)', border: '1px solid var(--danger)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--danger)', flexShrink: 0,
              }}>
                <Trash2 size={18} />
              </div>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700 }}>Delete user?</div>
                <div style={{ fontSize: '13px', color: 'var(--text-3)', marginTop: '2px' }}>This cannot be undone.</div>
              </div>
            </div>
            <div style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '10px 14px',
              fontSize: '13px', marginBottom: '20px',
            }}>
              <strong>{confirmDelete.name}</strong>
              <span style={{ color: 'var(--text-3)', marginLeft: '8px' }}>{confirmDelete.email}</span>
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
                style={{
                  padding: '8px 16px', borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)', background: 'transparent',
                  color: 'var(--text-2)', fontSize: '13px', cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  padding: '8px 16px', borderRadius: 'var(--radius)',
                  border: 'none', background: 'var(--danger)',
                  color: '#fff', fontSize: '13px', fontWeight: 600,
                  cursor: deleting ? 'not-allowed' : 'pointer',
                  opacity: deleting ? 0.7 : 1,
                }}
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Users</h1>
            {meta && (
              <p style={{ fontSize: '13px', color: 'var(--text-3)', marginTop: '4px' }}>
                {meta.total} total users
              </p>
            )}
          </div>

          {/* Search */}
          <div style={{ position: 'relative', width: '260px' }}>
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
                width: '100%',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                padding: '8px 12px 8px 32px',
                color: 'var(--text)', fontSize: '13px', outline: 'none',
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
        </div>

        {/* Table */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        }}>
          {loading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-3)' }}>
              Loading users…
            </div>
          ) : users.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-3)' }}>
              No users found.
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hide-mobile">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['#', 'User', 'Email', 'Role', 'Expires', 'Joined', ''].map((h) => (
                        <th key={h} style={{
                          padding: '12px 16px', textAlign: 'left',
                          fontSize: '12px', fontWeight: 600,
                          color: 'var(--text-3)', textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user, idx) => (
                      <UserRow
                        key={user.id}
                        user={user}
                        sno={(meta?.current_page - 1) * (meta?.per_page || 30) + idx + 1}
                        updating={updating === user.id}
                        onRoleChange={handleRoleChange}
                        onDelete={() => setConfirmDelete(user)}
                        onSetPlan={() => openPlanModal(user)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="show-mobile" style={{ display: 'none' }}>
                {users.map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    updating={updating === user.id}
                    onRoleChange={handleRoleChange}
                    onDelete={() => setConfirmDelete(user)}
                    onSetPlan={() => openPlanModal(user)}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Pagination */}
        {meta && meta.last_page > 1 && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginTop: '16px', flexWrap: 'wrap', gap: '8px',
          }}>
            <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>
              Page {meta.current_page} of {meta.last_page}
            </span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <PageBtn
                disabled={meta.current_page === 1}
                onClick={() => setPage(page - 1)}
                icon={<ChevronLeft size={16} />}
              />
              {Array.from({ length: Math.min(meta.last_page, 7) }, (_, i) => {
                const p = i + 1
                return (
                  <PageBtn
                    key={p}
                    label={p}
                    active={p === meta.current_page}
                    onClick={() => setPage(p)}
                  />
                )
              })}
              <PageBtn
                disabled={meta.current_page === meta.last_page}
                onClick={() => setPage(page + 1)}
                icon={<ChevronRight size={16} />}
              />
            </div>
          </div>
        )}
      </div>
    </>
  )
}

function RoleBadge({ role }) {
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.guest
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      padding: '3px 8px', borderRadius: '10px',
      background: cfg.bg, color: cfg.color,
      fontSize: '12px', fontWeight: 600,
    }}>
      {cfg.icon} {cfg.label}
    </span>
  )
}

function RoleSelect({ userId, current, updating, onChange }) {
  if (current === 'admin') return <RoleBadge role="admin" />
  return (
    <select
      value={current}
      disabled={updating}
      onChange={(e) => onChange(userId, e.target.value)}
      style={{
        background: 'var(--surface-2)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', padding: '5px 8px',
        color: 'var(--text)', fontSize: '13px', cursor: 'pointer',
        opacity: updating ? 0.5 : 1,
      }}
    >
      <option value="free">Free</option>
      <option value="pro">Pro</option>
      <option value="guest">Guest</option>
    </select>
  )
}

function UserRow({ user, sno, updating, onRoleChange, onDelete, onSetPlan }) {
  const expiry = user.plan_expires_at ? new Date(user.plan_expires_at) : null
  const expired = expiry && expiry < new Date()
  return (
    <tr style={{ borderBottom: '1px solid var(--border)' }}
      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
    >
      <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-3)', fontVariantNumeric: 'tabular-nums' }}>
        {sno}
      </td>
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
          <span style={{ fontSize: '14px', fontWeight: 500 }}>{user.name}</span>
        </div>
      </td>
      <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-2)' }}>
        {user.email}
      </td>
      <td style={{ padding: '14px 16px' }}>
        <RoleSelect userId={user.id} current={user.role} updating={updating} onChange={onRoleChange} />
      </td>
      <td style={{ padding: '14px 16px', fontSize: '12px' }}>
        {user.role === 'pro' ? (
          expiry
            ? <span style={{ color: expired ? 'var(--danger)' : 'var(--success)' }}>
                {expired ? '⚠ ' : ''}{expiry.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            : <span style={{ color: '#9333ea', fontWeight: 600 }}>Lifetime</span>
        ) : <span style={{ color: 'var(--text-3)' }}>—</span>}
      </td>
      <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-3)' }}>
        {new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
      </td>
      <td style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {updating && <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>Saving…</span>}
          {user.role !== 'admin' && (
            <>
              <button onClick={onSetPlan} title="Set plan" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: '30px', height: '30px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'transparent',
                color: 'var(--text-3)', cursor: 'pointer', transition: 'all 150ms ease',
              }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--brand-dim)'; e.currentTarget.style.color = 'var(--brand)'; e.currentTarget.style.borderColor = 'var(--brand)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.borderColor = 'var(--border)' }}
              >
                <Settings size={14} />
              </button>
              <button onClick={onDelete} title="Delete user" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: '30px', height: '30px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'transparent',
                color: 'var(--text-3)', cursor: 'pointer', transition: 'all 150ms ease',
              }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--danger-bg)'; e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.borderColor = 'var(--danger)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.borderColor = 'var(--border)' }}
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  )
}

function UserCard({ user, updating, onRoleChange, onDelete, onSetPlan }) {
  const expiry = user.plan_expires_at ? new Date(user.plan_expires_at) : null
  const expired = expiry && expiry < new Date()
  return (
    <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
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
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '14px', fontWeight: 500 }}>{user.name}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{user.email}</div>
          {user.role === 'pro' && (
            <div style={{ fontSize: '11px', marginTop: '2px', color: expiry ? (expired ? 'var(--danger)' : 'var(--success)') : '#9333ea' }}>
              {expiry ? (expired ? '⚠ Expired ' : 'Expires ') + expiry.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Lifetime'}
            </div>
          )}
        </div>
        {user.role !== 'admin' && (
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={onSetPlan} title="Set plan" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '30px', height: '30px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'transparent',
              color: 'var(--text-3)', cursor: 'pointer',
            }}><Settings size={14} /></button>
            <button onClick={onDelete} title="Delete user" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '30px', height: '30px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'transparent',
              color: 'var(--text-3)', cursor: 'pointer',
            }}><Trash2 size={14} /></button>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <RoleSelect userId={user.id} current={user.role} updating={updating} onChange={onRoleChange} />
        <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>
          {new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
      </div>
    </div>
  )
}

function PageBtn({ label, icon, active, disabled, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        minWidth: '32px', height: '32px', padding: '0 8px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: 'var(--radius)', fontSize: '13px',
        border: '1px solid var(--border)',
        background: active ? 'var(--brand)' : 'transparent',
        color: active ? '#fff' : disabled ? 'var(--text-3)' : 'var(--text)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 150ms ease',
      }}
    >
      {icon || label}
    </button>
  )
}
