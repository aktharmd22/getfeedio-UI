import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(str.length + (4 - str.length % 4) % 4, '=')
  try {
    return JSON.parse(atob(padded))
  } catch {
    return atob(padded)
  }
}

export default function JwtDecoder() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('jwt-decoder')
  const [token, setToken] = useState('')

  const decoded = useMemo(() => {
    const t = token.trim()
    if (!t) return null
    const parts = t.split('.')
    if (parts.length !== 3) return { error: 'Invalid JWT: must have exactly 3 parts (header.payload.signature)' }
    try {
      const header = base64UrlDecode(parts[0])
      const payload = base64UrlDecode(parts[1])
      const now = Math.floor(Date.now() / 1000)
      const isExpired = payload.exp ? payload.exp < now : false
      const expiresAt = payload.exp ? new Date(payload.exp * 1000).toLocaleString() : null
      const issuedAt = payload.iat ? new Date(payload.iat * 1000).toLocaleString() : null
      const notBefore = payload.nbf ? new Date(payload.nbf * 1000).toLocaleString() : null
      return { header, payload, isExpired, expiresAt, issuedAt, notBefore, signature: parts[2] }
    } catch {
      return { error: 'Failed to decode JWT. Ensure it is a valid base64url-encoded token.' }
    }
  }, [token])

  const handleChange = async (val) => {
    setToken(val)
    if (val.trim()) await recordUsage()
  }

  return (
    <ToolWrapper slug="jwt-decoder">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>
            JWT Token
          </label>
          <textarea
            value={token}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Paste your JWT token here (eyJhb…)"
            style={{
              width: '100%', height: '100px', resize: 'vertical',
              padding: '12px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'var(--surface-2)',
              color: 'var(--text)', fontSize: '12px', fontFamily: 'var(--font-mono)',
              outline: 'none', lineHeight: 1.6, wordBreak: 'break-all',
            }}
          />
        </div>

        {decoded?.error && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '12px 16px', borderRadius: 'var(--radius)',
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
            color: '#ef4444', fontSize: '13px',
          }}>
            <AlertCircle size={14} /> {decoded.error}
          </div>
        )}

        {decoded && !decoded.error && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Expiry status */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '12px 16px', borderRadius: 'var(--radius-lg)',
              background: decoded.isExpired ? 'rgba(239,68,68,0.08)' : 'rgba(34,197,94,0.08)',
              border: `1px solid ${decoded.isExpired ? 'rgba(239,68,68,0.25)' : 'rgba(34,197,94,0.3)'}`,
              color: decoded.isExpired ? '#ef4444' : '#22c55e',
            }}>
              {decoded.isExpired ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              <div style={{ fontSize: '13px' }}>
                <strong>{decoded.isExpired ? 'Token is EXPIRED' : 'Token is valid'}</strong>
                {decoded.expiresAt && (
                  <span style={{ opacity: 0.85 }}> — {decoded.isExpired ? 'Expired' : 'Expires'} {decoded.expiresAt}</span>
                )}
                {!decoded.expiresAt && <span style={{ opacity: 0.85 }}> — No expiry set</span>}
              </div>
            </div>

            {/* Header */}
            <Section title="Header" color="#f59e0b" data={decoded.header} />
            {/* Payload */}
            <Section title="Payload" color="var(--brand)" data={decoded.payload} extras={[
              decoded.issuedAt && { key: 'iat (readable)', value: decoded.issuedAt },
              decoded.expiresAt && { key: 'exp (readable)', value: decoded.expiresAt },
              decoded.notBefore && { key: 'nbf (readable)', value: decoded.notBefore },
            ].filter(Boolean)} />

            {/* Signature */}
            <div style={{ padding: '14px 16px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', background: 'var(--surface-2)' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                Signature
                <span style={{ fontWeight: 400, marginLeft: '8px', color: 'var(--text-3)', textTransform: 'none' }}>
                  (not verified — use server-side validation to verify)
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: '#a855f7', wordBreak: 'break-all' }}>
                {decoded.signature}
              </div>
            </div>
          </div>
        )}
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}

function Section({ title, color, data, extras = [] }) {
  return (
    <div style={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', overflow: 'hidden' }}>
      <div style={{ padding: '10px 16px', background: `${color}14`, borderBottom: '1px solid var(--border)' }}>
        <span style={{ fontSize: '12px', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{title}</span>
      </div>
      <div style={{ padding: '14px 16px' }}>
        <pre style={{
          fontFamily: 'var(--font-mono)', fontSize: '13px',
          color: 'var(--text)', margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all',
        }}>
          {JSON.stringify(data, null, 2)}
        </pre>
        {extras.map((ex) => (
          <div key={ex.key} style={{
            display: 'flex', gap: '10px', marginTop: '8px', paddingTop: '8px',
            borderTop: '1px dashed var(--border)', fontSize: '12px',
          }}>
            <span style={{ color: 'var(--text-3)', minWidth: '120px' }}>{ex.key}</span>
            <span style={{ color, fontFamily: 'var(--font-mono)' }}>{ex.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
