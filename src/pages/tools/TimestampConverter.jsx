import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import { Copy, CheckCircle2, RefreshCw } from 'lucide-react'

function fmtDate(d) {
  try { return new Date(d).toISOString().replace('T', ' ').slice(0, 19) + ' UTC' } catch { return 'Invalid' }
}

export default function TimestampConverter() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('timestamp-converter')
  const [tsInput, setTsInput] = useState('')
  const [dateInput, setDateInput] = useState('')
  const [unit, setUnit] = useState('s')
  const [tsResult, setTsResult] = useState(null)
  const [dateResult, setDateResult] = useState(null)
  const [now, setNow] = useState(Math.floor(Date.now() / 1000))
  const [copied, setCopied] = useState('')

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000)
    return () => clearInterval(id)
  }, [])

  const handleTsConvert = async () => {
    const ts = unit === 'ms' ? parseInt(tsInput) : parseInt(tsInput) * 1000
    await recordUsage()
    if (!isNaN(ts)) setTsResult({ ms: ts, s: Math.floor(ts / 1000), date: fmtDate(ts), local: new Date(ts).toLocaleString() })
  }

  const handleDateConvert = async () => {
    await recordUsage()
    const d = new Date(dateInput)
    if (!isNaN(d.getTime())) {
      setDateResult({ ms: d.getTime(), s: Math.floor(d.getTime() / 1000) })
    }
  }

  const copy = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(''), 2000)
  }

  const CopyBtn = ({ text, id }) => (
    <button onClick={() => copy(text, id)} style={{
      padding: '3px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
      background: 'transparent', color: 'var(--brand)', fontSize: '11px', cursor: 'pointer',
      display: 'flex', alignItems: 'center', gap: '3px',
    }}>
      {copied === id ? <><CheckCircle2 size={10} /> Copied</> : <><Copy size={10} /> Copy</>}
    </button>
  )

  return (
    <ToolWrapper slug="timestamp-converter">
      {/* Live now */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', borderRadius: 'var(--radius-lg)',
        background: 'var(--brand-dim)', border: '1px solid rgba(46,126,239,0.2)',
        marginBottom: '24px', flexWrap: 'wrap', gap: '8px',
      }}>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '2px' }}>Current Unix timestamp</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: 'var(--brand)' }}>{now}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '2px' }}>In milliseconds</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: 'var(--text-2)' }}>{now * 1000}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
        {/* Timestamp → Date */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-2)' }}>Timestamp → Date</h3>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <Input
                label="Unix Timestamp"
                type="number"
                placeholder={String(now)}
                value={tsInput}
                onChange={(e) => setTsInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleTsConvert()}
              />
            </div>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '1px' }}>
              {['s', 'ms'].map((u) => (
                <button key={u} onClick={() => setUnit(u)} style={{
                  padding: '10px 12px', borderRadius: 'var(--radius)',
                  border: `1px solid ${unit === u ? 'var(--brand)' : 'var(--border)'}`,
                  background: unit === u ? 'var(--brand-dim)' : 'transparent',
                  color: unit === u ? 'var(--brand)' : 'var(--text-2)',
                  fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                }}>{u}</button>
              ))}
            </div>
          </div>
          <Button variant="primary" onClick={handleTsConvert} disabled={!tsInput} style={{ alignSelf: 'flex-start', padding: '9px 18px' }}>
            Convert
          </Button>
          {tsResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { label: 'UTC', value: tsResult.date, id: 'utc' },
                { label: 'Local time', value: tsResult.local, id: 'local' },
                { label: 'Milliseconds', value: String(tsResult.ms), id: 'ms' },
              ].map((r, i) => (
                <div key={r.label} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '9px 12px', borderRadius: 'var(--radius)',
                  background: i % 2 === 0 ? 'var(--surface-2)' : 'transparent',
                }}>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{r.label}</div>
                    <div style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>{r.value}</div>
                  </div>
                  <CopyBtn text={r.value} id={r.id} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Date → Timestamp */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-2)' }}>Date → Timestamp</h3>
          <Input
            label="Date & Time"
            type="datetime-local"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
          />
          <Button variant="primary" onClick={handleDateConvert} disabled={!dateInput} style={{ alignSelf: 'flex-start', padding: '9px 18px' }}>
            Convert
          </Button>
          {dateResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { label: 'Unix seconds', value: String(dateResult.s), id: 'ts_s' },
                { label: 'Unix milliseconds', value: String(dateResult.ms), id: 'ts_ms' },
              ].map((r, i) => (
                <div key={r.label} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '9px 12px', borderRadius: 'var(--radius)',
                  background: i % 2 === 0 ? 'var(--surface-2)' : 'transparent',
                }}>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{r.label}</div>
                    <div style={{ fontSize: '14px', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--brand)' }}>{r.value}</div>
                  </div>
                  <CopyBtn text={r.value} id={r.id} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
