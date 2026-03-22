import React, { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { Save, Upload, Eye, EyeOff, CheckCircle, AlertCircle, Info as InfoIcon } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import api from '@/lib/axios'
import useSettingsStore from '@/store/settingsStore'

const PLACEHOLDER = '__configured__'

export default function AdminSettings() {
  const { setSettings } = useSettingsStore()
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)
  const [error, setError]       = useState('')

  const [form, setForm] = useState({
    // Site identity
    site_name: '', site_tagline: '',
    // Limits
    guest_daily_limit: 3, free_user_daily_limit: 20, pro_user_daily_limit: 9999,
    // Analytics
    google_analytics_id: '', adsense_id: '',
    // Razorpay
    razorpay_key_id: '', razorpay_key_secret: '',
    // Mail
    mail_host: '', mail_port: 587, mail_encryption: 'tls',
    mail_username: '', mail_password: '',
    mail_from_address: '', mail_from_name: '',
  })

  // Track which secret fields are server-configured (show badge instead of empty input)
  const [configured, setConfigured] = useState({ razorpay_key_secret: false, mail_password: false })
  const [showSecrets, setShowSecrets] = useState({ razorpay_key_secret: false, mail_password: false })

  useEffect(() => {
    api.get('/api/admin/settings').then((res) => {
      const data = res.data
      // Detect configured secrets before merging into form
      setConfigured({
        razorpay_key_secret: data.razorpay_key_secret === PLACEHOLDER,
        mail_password:       data.mail_password       === PLACEHOLDER,
      })
      // Replace placeholder with empty string so inputs don't show garbage
      const clean = { ...data }
      if (clean.razorpay_key_secret === PLACEHOLDER) clean.razorpay_key_secret = ''
      if (clean.mail_password       === PLACEHOLDER) clean.mail_password       = ''
      setForm((prev) => ({ ...prev, ...clean }))
    }).catch(() => setError('Failed to load settings.'))
      .finally(() => setLoading(false))
  }, [])

  const set = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }))
    // If user starts typing in a secret field, clear the "configured" badge
    if (key === 'razorpay_key_secret' || key === 'mail_password') {
      setConfigured((prev) => ({ ...prev, [key]: false }))
    }
  }

  const handleSave = async () => {
    setSaving(true); setError(''); setSaved(false)
    try {
      // Build payload — only send known saveable keys (no logo_url / favicon_url here)
      const saveableKeys = [
        'site_name', 'site_tagline',
        'guest_daily_limit', 'free_user_daily_limit', 'pro_user_daily_limit',
        'google_analytics_id', 'adsense_id',
        'razorpay_key_id', 'razorpay_key_secret',
        'mail_host', 'mail_port', 'mail_encryption',
        'mail_username', 'mail_password',
        'mail_from_address', 'mail_from_name',
      ]
      const payload = {}
      for (const key of saveableKeys) {
        const val = form[key]
        // Send PLACEHOLDER for blank secrets so backend doesn't overwrite
        if (key === 'razorpay_key_secret' && !val && configured.razorpay_key_secret) {
          payload[key] = PLACEHOLDER; continue
        }
        if (key === 'mail_password' && !val && configured.mail_password) {
          payload[key] = PLACEHOLDER; continue
        }
        // Convert empty string to null for optional fields
        payload[key] = val === '' ? null : val
      }

      await api.put('/api/admin/settings', payload)

      setSettings({
        siteName:        form.site_name,
        siteTagline:     form.site_tagline,
        logoUrl:         form.logo_url  || undefined,
        faviconUrl:      form.favicon_url || undefined,
        guestDailyLimit: form.guest_daily_limit,
        freeDailyLimit:  form.free_user_daily_limit,
        proDailyLimit:   form.pro_user_daily_limit,
      })

      // Re-fetch so configured badges reflect the newly saved secrets
      const fresh = await api.get('/api/admin/settings')
      const data  = fresh.data
      setConfigured({
        razorpay_key_secret: data.razorpay_key_secret === PLACEHOLDER,
        mail_password:       data.mail_password       === PLACEHOLDER,
      })
      const clean = { ...data }
      if (clean.razorpay_key_secret === PLACEHOLDER) clean.razorpay_key_secret = ''
      if (clean.mail_password       === PLACEHOLDER) clean.mail_password       = ''
      setForm((prev) => ({ ...prev, ...clean }))

      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save settings.')
    } finally { setSaving(false) }
  }

  const handleLogoUpload = async (e, field) => {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    fd.append('field', field)
    try {
      const res = await api.post('/api/admin/settings/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      set(field, res.data.url)
      if (field === 'logo_url')    setSettings({ logoUrl: res.data.url })
      if (field === 'favicon_url') setSettings({ faviconUrl: res.data.url })
    } catch { setError('File upload failed.') }
  }

  if (loading) return <div style={{ padding: '40px', color: 'var(--text-2)' }}>Loading settings…</div>

  return (
    <>
      <Helmet><title>Settings — Admin | GetFeedio</title></Helmet>

      <div style={{ maxWidth: '720px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '6px' }}>Settings</h1>
          <p style={{ color: 'var(--text-2)', fontSize: '14px' }}>
            Manage site identity, usage limits, analytics, mail, and payments.
          </p>
        </div>

        {error && (
          <div style={{
            padding: '12px 16px', background: 'var(--danger-bg)',
            border: '1px solid var(--danger)', borderRadius: 'var(--radius)',
            color: 'var(--danger)', fontSize: '14px', marginBottom: '24px',
          }}>{error}</div>
        )}

        {/* ── Site Identity ── */}
        <SettingSection title="Site Identity" desc="Brand name, tagline, logo, and favicon.">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input label="Site name" value={form.site_name}
              onChange={(e) => set('site_name', e.target.value)} />
            <Input label="Site tagline" value={form.site_tagline}
              onChange={(e) => set('site_tagline', e.target.value)} />

            <div>
              <label style={labelStyle}>Logo (square, PNG recommended)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                {form.logo_url && (
                  <img src={form.logo_url} alt="Logo"
                    style={{ height: '48px', width: 'auto', borderRadius: 'var(--radius)', background: 'var(--surface-3)', padding: '4px' }} />
                )}
                <UploadBtn onChange={(e) => handleLogoUpload(e, 'logo_url')} label="Upload logo" />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Favicon (.ico or .png)</label>
              <UploadBtn onChange={(e) => handleLogoUpload(e, 'favicon_url')} accept=".ico,image/png" label="Upload favicon" />
            </div>
          </div>
        </SettingSection>

        {/* ── Usage Limits ── */}
        <SettingSection title="Free Usage Limits" desc="Tool uses per user tier per day. Changes take effect within 60 seconds.">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            <QuotaRow label="Guest (no account, by IP)" hint="Default: 3"
              value={form.guest_daily_limit} onChange={(v) => set('guest_daily_limit', v)} />
            <QuotaRow label="Free user (signed in)" hint="Default: 20"
              value={form.free_user_daily_limit} onChange={(v) => set('free_user_daily_limit', v)} />
            <QuotaRow label="Pro user (paid plan)" hint="9999 = unlimited"
              value={form.pro_user_daily_limit} onChange={(v) => set('pro_user_daily_limit', v)} last />
          </div>
          <InfoBox>
            Guest limit is shared per IP. Multiple users on the same network share the guest quota.
          </InfoBox>
        </SettingSection>

        {/* ── Analytics & Ads ── */}
        <SettingSection title="Analytics & Ads" desc="Add tracking and monetization IDs.">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input label="Google Analytics ID" placeholder="G-XXXXXXXXXX"
              value={form.google_analytics_id} onChange={(e) => set('google_analytics_id', e.target.value)} />
            <Input label="Google AdSense ID" placeholder="ca-pub-XXXXXXXXXXXXXXXX"
              value={form.adsense_id} onChange={(e) => set('adsense_id', e.target.value)} />
          </div>
        </SettingSection>

        {/* ── Razorpay ── */}
        <SettingSection
          title="Razorpay"
          desc="Payment gateway credentials for Pro plan checkout."
          badge={form.razorpay_key_id && configured.razorpay_key_secret ? 'configured' : 'not-configured'}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input label="Key ID" placeholder="rzp_live_XXXXXXXXXXXXXXXX"
              value={form.razorpay_key_id} onChange={(e) => set('razorpay_key_id', e.target.value)} />
            <SecretField
              label="Key Secret"
              placeholder="Enter secret key…"
              value={form.razorpay_key_secret}
              onChange={(v) => set('razorpay_key_secret', v)}
              isConfigured={configured.razorpay_key_secret}
              show={showSecrets.razorpay_key_secret}
              onToggleShow={() => setShowSecrets(s => ({ ...s, razorpay_key_secret: !s.razorpay_key_secret }))}
            />
          </div>
        </SettingSection>

        {/* ── Mail / SMTP ── */}
        <SettingSection
          title="Mail / SMTP"
          desc="Outgoing email for verification, contact form, and notifications."
          badge={form.mail_host && configured.mail_password ? 'configured' : 'not-configured'}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '12px', alignItems: 'end' }}>
              <Input label="SMTP Host" placeholder="smtp.gmail.com"
                value={form.mail_host} onChange={(e) => set('mail_host', e.target.value)} />
              <div>
                <label style={labelStyle}>Port</label>
                <input type="number" value={form.mail_port}
                  onChange={(e) => set('mail_port', parseInt(e.target.value) || 587)}
                  style={{ ...numInputStyle, width: '80px' }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                  onBlur={(e)  => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Encryption</label>
              <select value={form.mail_encryption}
                onChange={(e) => set('mail_encryption', e.target.value)}
                style={selectStyle}
                onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                onBlur={(e)  => e.target.style.borderColor = 'var(--border)'}
              >
                <option value="tls">TLS (recommended, port 587)</option>
                <option value="ssl">SSL (port 465)</option>
                <option value="none">None (port 25)</option>
              </select>
            </div>

            <Input label="SMTP Username" placeholder="you@gmail.com"
              value={form.mail_username} onChange={(e) => set('mail_username', e.target.value)} />

            <SecretField
              label="SMTP Password / App Password"
              placeholder="Enter password…"
              value={form.mail_password}
              onChange={(v) => set('mail_password', v)}
              isConfigured={configured.mail_password}
              show={showSecrets.mail_password}
              onToggleShow={() => setShowSecrets(s => ({ ...s, mail_password: !s.mail_password }))}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <Input label="From Address" placeholder="noreply@getfeedio.com" type="email"
                value={form.mail_from_address} onChange={(e) => set('mail_from_address', e.target.value)} />
              <Input label="From Name" placeholder="GetFeedio Tools"
                value={form.mail_from_name} onChange={(e) => set('mail_from_name', e.target.value)} />
            </div>
          </div>

          {/* Hostinger quick-fill */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '16px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-3)', alignSelf: 'center' }}>Quick fill:</span>
            <button type="button" onClick={() => {
              set('mail_host', 'smtp.hostinger.com')
              set('mail_port', 465)
              set('mail_encryption', 'ssl')
            }} style={presetBtn}>Hostinger (SSL 465)</button>
            <button type="button" onClick={() => {
              set('mail_host', 'smtp.hostinger.com')
              set('mail_port', 587)
              set('mail_encryption', 'tls')
            }} style={presetBtn}>Hostinger (TLS 587)</button>
            <button type="button" onClick={() => {
              set('mail_host', 'smtp.gmail.com')
              set('mail_port', 587)
              set('mail_encryption', 'tls')
            }} style={presetBtn}>Gmail (TLS 587)</button>
          </div>

          <InfoBox style={{ marginTop: '12px' }}>
            <strong>Hostinger:</strong> Use your full email as username (e.g. <em>noreply@getfeedio.com</em>) and your email password. Port 465 + SSL recommended.<br />
            <strong>Gmail:</strong> Use an <em>App Password</em> — enable 2FA first at myaccount.google.com → Security → App passwords.
          </InfoBox>
        </SettingSection>

        {/* Save */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
          <Button variant="primary" size="md" loading={saving} onClick={handleSave}>
            <Save size={15} /> Save all settings
          </Button>
          {saved && <span style={{ fontSize: '13px', color: 'var(--success)' }}>Settings saved.</span>}
        </div>
      </div>
    </>
  )
}

/* ─── Sub-components ─── */

function SettingSection({ title, desc, children, badge }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', marginBottom: '20px', overflow: 'hidden',
    }}>
      <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text)', marginBottom: '2px' }}>{title}</div>
          <div style={{ fontSize: '13px', color: 'var(--text-3)' }}>{desc}</div>
        </div>
        {badge && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 600,
            flexShrink: 0,
            background: badge === 'configured' ? 'var(--success-bg)' : 'rgba(245,158,11,0.12)',
            color:      badge === 'configured' ? 'var(--success)'    : '#d97706',
            border:     `1px solid ${badge === 'configured' ? 'rgba(34,197,94,0.3)' : 'rgba(245,158,11,0.3)'}`,
          }}>
            {badge === 'configured'
              ? <><CheckCircle size={11} /> Configured</>
              : <><AlertCircle size={11} /> Not configured</>}
          </div>
        )}
      </div>
      <div style={{ padding: '20px' }}>{children}</div>
    </div>
  )
}

function SecretField({ label, placeholder, value, onChange, isConfigured, show, onToggleShow }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
        <label style={labelStyle}>{label}</label>
        {isConfigured && (
          <span style={{ fontSize: '12px', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <CheckCircle size={11} /> Saved — type to replace
          </span>
        )}
      </div>
      <div style={{ position: 'relative' }}>
        <input
          type={show ? 'text' : 'password'}
          placeholder={isConfigured ? '••••••••••••••••' : placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: '100%', padding: '9px 40px 9px 12px',
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '14px',
            outline: 'none', boxSizing: 'border-box', fontFamily: 'var(--font-mono)',
            transition: 'border-color 150ms',
          }}
          onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
          onBlur={(e)  => e.target.style.borderColor = 'var(--border)'}
        />
        <button type="button" onClick={onToggleShow} style={{
          position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
          background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)',
          display: 'flex', alignItems: 'center',
        }}>
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </div>
  )
}

function QuotaRow({ label, hint, value, onChange, last = false }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: '16px', padding: '16px 0',
      borderBottom: last ? 'none' : '1px solid var(--border)', flexWrap: 'wrap',
    }}>
      <div style={{ flex: 1, minWidth: '200px' }}>
        <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)', marginBottom: '3px' }}>{label}</div>
        <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{hint}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <input type="number" min="1" max="9999" value={value}
          onChange={(e) => onChange(parseInt(e.target.value, 10) || 1)}
          style={{ ...numInputStyle, width: '80px', textAlign: 'center' }}
          onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
          onBlur={(e)  => e.target.style.borderColor = 'var(--border)'}
        />
        <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>uses / day</span>
      </div>
    </div>
  )
}

function InfoBox({ children, style }) {
  return (
    <div style={{
      marginTop: '16px', padding: '12px 14px',
      background: 'var(--info-bg)', border: '1px solid rgba(46,126,239,0.3)',
      borderRadius: 'var(--radius)', display: 'flex', gap: '10px', ...style,
    }}>
      <InfoIcon size={15} style={{ color: 'var(--brand)', flexShrink: 0, marginTop: '1px' }} />
      <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.6, margin: 0 }}>{children}</p>
    </div>
  )
}

function UploadBtn({ onChange, accept = 'image/*', label }) {
  return (
    <label style={{ cursor: 'pointer' }}>
      <input type="file" accept={accept} style={{ display: 'none' }} onChange={onChange} />
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: '8px 14px', borderRadius: 'var(--radius)',
        border: '1px solid var(--border)', background: 'transparent',
        color: 'var(--text)', fontSize: '13px', cursor: 'pointer',
      }}>
        <Upload size={14} /> {label}
      </span>
    </label>
  )
}

// ─── Shared styles ───
const labelStyle = { fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '6px' }

const numInputStyle = {
  background: 'var(--surface-2)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius)', padding: '8px 12px',
  color: 'var(--text)', fontSize: '14px', fontFamily: 'var(--font-mono)',
  outline: 'none', transition: 'border-color 150ms',
}

const selectStyle = {
  width: '100%', padding: '9px 12px',
  background: 'var(--surface-2)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '14px',
  outline: 'none', cursor: 'pointer', transition: 'border-color 150ms',
}

const presetBtn = {
  padding: '5px 12px', fontSize: '12px', fontWeight: 500,
  background: 'var(--surface-2)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius)', color: 'var(--text-2)', cursor: 'pointer',
}

