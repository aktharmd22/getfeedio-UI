import React from 'react'
import { Share2 } from 'lucide-react'

export default function ShareCard({ title, result, subtitle, accentColor = '#2E7EEF' }) {
  const generate = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 630
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, 1200, 630)

    ctx.fillStyle = accentColor
    ctx.fillRect(0, 0, 8, 630)

    ctx.font = 'bold 28px sans-serif'
    ctx.fillStyle = '#ffffff'
    ctx.fillText('GetFeedio', 48, 60)

    ctx.font = 'bold 96px sans-serif'
    ctx.fillStyle = accentColor
    ctx.fillText(String(result).slice(0, 20), 48, 280)

    ctx.font = '40px sans-serif'
    ctx.fillStyle = '#f0f0f8'
    ctx.fillText(String(title).slice(0, 40), 48, 360)

    ctx.font = '28px sans-serif'
    ctx.fillStyle = '#8888a0'
    ctx.fillText(subtitle || 'tools.getfeedio.com', 48, 430)

    const link = document.createElement('a')
    link.download = 'getfeedio-result.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <button
      onClick={generate}
      style={{
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '8px 16px',
        fontSize: '13px',
        color: 'var(--text-2)',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
      }}
    >
      <Share2 size={13} /> Share result
    </button>
  )
}
