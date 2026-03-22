import React, { useState, useRef } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'
import QRCode from 'qrcode'

export default function QrCodeGenerator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('qr-code-generator')
  const [input, setInput] = useState('')
  const [dataUrl, setDataUrl] = useState('')
  const [error, setError] = useState('')

  const generate = async () => {
    setError('')
    try {
      const url = await QRCode.toDataURL(input, {
        width: 300,
        margin: 2,
        color: { dark: '#f0f0f8', light: '#111118' },
      })
      setDataUrl(url)
      await recordUsage()
    } catch {
      setError('Failed to generate QR code.')
    }
  }

  const download = async () => {
    // Generate standard black-on-white for download (scannable by all QR readers)
    const printUrl = await QRCode.toDataURL(input, {
      width: 600,
      margin: 3,
      color: { dark: '#000000', light: '#ffffff' },
    })
    const a = document.createElement('a')
    a.href = printUrl
    a.download = 'qrcode.png'
    a.click()
  }

  return (
    <ToolWrapper slug="qr-code-generator">
      <div style={{ maxWidth: '480px' }}>
        <Input
          label="Text or URL"
          placeholder="https://example.com"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          style={{ marginBottom: '12px' }}
        />
        <Button variant="primary" size="md" onClick={generate} disabled={!input}>
          Generate QR Code
        </Button>
      </div>

      {error && (
        <div style={{ marginTop: '12px', color: 'var(--danger)', fontSize: '14px' }}>{error}</div>
      )}

      {dataUrl && (
        <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '12px' }}>
          <div style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '16px', display: 'inline-block',
          }}>
            <img src={dataUrl} alt="QR Code" style={{ display: 'block', maxWidth: '100%', height: 'auto' }} />
          </div>
          <Button variant="ghost" size="sm" onClick={download}>
            Download PNG
          </Button>
        </div>
      )}

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
