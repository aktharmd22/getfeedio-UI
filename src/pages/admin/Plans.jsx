import React, { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { Plus, Edit2, Trash2, GripVertical, X, Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import api from '@/lib/axios'

const EMPTY_PLAN = {
  name: '', slug: '', badge: '', price_monthly: 0, price_yearly: 0,
  features: [''], cta_label: 'Get started', cta_url: '',
  highlight_color: '', is_highlighted: false, is_active: true,
  sort_order: 99,
}

export default function AdminPlans() {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null = list, 'new' = new, id = edit

  const load = () => {
    setLoading(true)
    api.get('/api/admin/plans').then((res) => {
      setPlans(res.data)
    }).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this plan?')) return
    await api.delete(`/api/admin/plans/${id}`)
    load()
  }

  const editingPlan = editing && editing !== 'new' ? plans.find((p) => p.id === editing) : null

  if (editing) {
    return <PlanEditor plan={editingPlan} onSaved={() => { setEditing(null); load() }} onCancel={() => setEditing(null)} />
  }

  return (
    <>
      <Helmet><title>Plans — Admin | GetFeedio</title></Helmet>

      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '4px' }}>Pricing Plans</h1>
            <p style={{ color: 'var(--text-2)', fontSize: '14px' }}>Manage the plans shown on the Pricing page.</p>
          </div>
          <Button variant="primary" onClick={() => setEditing('new')}>
            <Plus size={15} /> New plan
          </Button>
        </div>

        {loading ? (
          <div style={{ color: 'var(--text-3)', padding: '40px 0', textAlign: 'center' }}>Loading…</div>
        ) : plans.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <p style={{ color: 'var(--text-3)', marginBottom: '16px' }}>No plans yet.</p>
            <Button variant="primary" onClick={() => setEditing('new')}><Plus size={15} /> Create first plan</Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {plans.map((plan) => (
              <div key={plan.id} style={{
                background: 'var(--surface)', border: `1px solid ${plan.is_highlighted ? (plan.highlight_color || 'var(--brand)') : 'var(--border)'}`,
                borderRadius: 'var(--radius-lg)', padding: '20px',
                display: 'flex', alignItems: 'flex-start', gap: '16px',
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 700, fontSize: '16px', color: plan.highlight_color || 'var(--text)' }}>{plan.name}</span>
                    {plan.badge && (
                      <span style={{
                        fontSize: '11px', fontWeight: 700, padding: '2px 10px', borderRadius: '20px',
                        background: plan.is_highlighted ? (plan.highlight_color || 'var(--brand)') : 'var(--surface-2)',
                        color: plan.is_highlighted ? '#fff' : 'var(--text-2)',
                      }}>{plan.badge}</span>
                    )}
                    {!plan.is_active && (
                      <span style={{ fontSize: '11px', color: 'var(--text-3)', background: 'var(--surface-3)', borderRadius: '20px', padding: '2px 8px' }}>Inactive</span>
                    )}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '10px' }}>
                    ₹{plan.price_monthly}/mo · ₹{plan.price_yearly}/yr · Slug: {plan.slug}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {(plan.features || []).slice(0, 4).map((f, i) => (
                      <span key={i} style={{
                        fontSize: '12px', padding: '3px 10px', borderRadius: '20px',
                        background: 'var(--surface-2)', border: '1px solid var(--border)',
                        color: 'var(--text-2)',
                      }}>{f}</span>
                    ))}
                    {(plan.features || []).length > 4 && (
                      <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>+{plan.features.length - 4} more</span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                  <IconBtn title="Edit" onClick={() => setEditing(plan.id)}><Edit2 size={14} /></IconBtn>
                  <IconBtn title="Delete" danger onClick={() => handleDelete(plan.id)}><Trash2 size={14} /></IconBtn>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

function PlanEditor({ plan, onSaved, onCancel }) {
  const [form, setForm] = useState(plan ? {
    ...plan,
    features: plan.features?.length ? plan.features : [''],
  } : { ...EMPTY_PLAN })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }))

  const setFeature = (i, val) => {
    const f = [...form.features]
    f[i] = val
    set('features', f)
  }
  const addFeature = () => set('features', [...form.features, ''])
  const removeFeature = (i) => set('features', form.features.filter((_, j) => j !== i))

  const handleSave = async () => {
    setSaving(true)
    setError('')
    const payload = {
      ...form,
      features: form.features.filter((f) => f.trim()),
      price_monthly: parseFloat(form.price_monthly) || 0,
      price_yearly: parseFloat(form.price_yearly) || 0,
      sort_order: parseInt(form.sort_order) || 99,
    }
    try {
      if (plan?.id) {
        await api.put(`/api/admin/plans/${plan.id}`, payload)
      } else {
        await api.post('/api/admin/plans', payload)
      }
      onSaved()
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700 }}>{plan ? 'Edit plan' : 'New plan'}</h1>
        <button onClick={onCancel} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px' }}>
          <X size={16} /> Cancel
        </button>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'var(--danger-bg)', border: '1px solid var(--danger)', borderRadius: 'var(--radius)', color: 'var(--danger)', fontSize: '14px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      <div style={{ maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input label="Plan name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Pro" />
          <Input label="Slug" value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="pro" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input label="Price monthly (₹)" type="number" value={form.price_monthly} onChange={(e) => set('price_monthly', e.target.value)} />
          <Input label="Price yearly (₹)" type="number" value={form.price_yearly} onChange={(e) => set('price_yearly', e.target.value)} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input label="Badge text" value={form.badge} onChange={(e) => set('badge', e.target.value)} placeholder="Most Popular" />
          <Input label="CTA label" value={form.cta_label} onChange={(e) => set('cta_label', e.target.value)} placeholder="Get started" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input label="Highlight color (hex)" value={form.highlight_color} onChange={(e) => set('highlight_color', e.target.value)} placeholder="#2563eb" />
          <Input label="Sort order" type="number" value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
        </div>

        <div style={{ display: 'flex', gap: '20px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px' }}>
            <input type="checkbox" checked={form.is_highlighted} onChange={(e) => set('is_highlighted', e.target.checked)} />
            Highlighted (featured card)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px' }}>
            <input type="checkbox" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} />
            Active (show on pricing page)
          </label>
        </div>

        {/* Features */}
        <div>
          <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>Features</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {form.features.map((f, i) => (
              <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="text"
                  value={f}
                  onChange={(e) => setFeature(i, e.target.value)}
                  placeholder={`Feature ${i + 1}`}
                  style={{
                    flex: 1, padding: '8px 10px',
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '13px', outline: 'none',
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
                <button
                  onClick={() => removeFeature(i)}
                  disabled={form.features.length === 1}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: '4px', opacity: form.features.length === 1 ? 0.3 : 1 }}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            <button
              onClick={addFeature}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 12px', borderRadius: 'var(--radius)',
                border: '1px dashed var(--border)', background: 'transparent',
                color: 'var(--text-3)', fontSize: '13px', cursor: 'pointer',
                width: 'fit-content',
              }}
            >
              <Plus size={13} /> Add feature
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
          <Button variant="primary" size="md" loading={saving} onClick={handleSave}>
            <Check size={15} /> Save plan
          </Button>
          <Button variant="ghost" size="md" onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    </div>
  )
}

function IconBtn({ children, onClick, title, danger = false }) {
  return (
    <button
      onClick={onClick} title={title}
      style={{
        width: '30px', height: '30px', borderRadius: 'var(--radius)',
        border: '1px solid var(--border)', background: 'transparent',
        color: danger ? 'var(--danger)' : 'var(--text-2)',
        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 150ms ease',
      }}
      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
    >
      {children}
    </button>
  )
}
