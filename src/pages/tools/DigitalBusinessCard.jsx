import React, { useState, useEffect, useRef, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import QRCode from 'qrcode'
import { Image, Download, Share2, User } from 'lucide-react'

const THEMES = {
  Dark: {
    cardBg: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    namColor: '#ffffff',
    textColor: '#a0aec0',
    accentColor: '#4299e1',
    qrBg: '#ffffff',
    qrFg: '#1a1a2e',
  },
  Light: {
    cardBg: 'linear-gradient(135deg, #ffffff 0%, #f7fafc 100%)',
    namColor: '#1a202c',
    textColor: '#4a5568',
    accentColor: '#3182ce',
    qrBg: '#1a202c',
    qrFg: '#ffffff',
  },
  Blue: {
    cardBg: 'linear-gradient(135deg, #2b6cb0 0%, #2c5282 50%, #1a365d 100%)',
    namColor: '#ffffff',
    textColor: '#bee3f8',
    accentColor: '#90cdf4',
    qrBg: '#ffffff',
    qrFg: '#1a365d',
  },
  Minimal: {
    cardBg: 'linear-gradient(135deg, #f9f9f9 0%, #ececec 100%)',
    namColor: '#111111',
    textColor: '#555555',
    accentColor: '#111111',
    qrBg: '#111111',
    qrFg: '#f9f9f9',
  },
}

function buildVCard(form) {
  const { name, title, company, email, phone, website, linkedin, twitter, github, photo } = form
  const parts = ['BEGIN:VCARD', 'VERSION:3.0']
  if (name) parts.push(`FN:${name}`)
  if (name) {
    const [first, ...rest] = name.split(' ')
    parts.push(`N:${rest.join(' ')};${first};;;`)
  }
  if (title) parts.push(`TITLE:${title}`)
  if (company) parts.push(`ORG:${company}`)
  if (email) parts.push(`EMAIL;TYPE=INTERNET:${email}`)
  if (phone) parts.push(`TEL;TYPE=CELL:${phone}`)
  if (website) parts.push(`URL:${website}`)
  if (linkedin) parts.push(`URL;type=LinkedIn:${linkedin}`)
  if (twitter) parts.push(`URL;type=Twitter:${twitter}`)
  if (github) parts.push(`URL;type=GitHub:${github}`)
  if (photo) parts.push(`PHOTO;ENCODING=b;TYPE=JPEG:${photo.split(',')[1] || ''}`)
  parts.push('END:VCARD')
  return parts.join('\r\n')
}

function CardPreview({ form, theme, qrDataUrl }) {
  const t = THEMES[theme]
  const hasPhoto = !!form.photo
  const cardStyle = {
    width: '340px',
    height: '215px',
    borderRadius: '12px',
    background: t.cardBg,
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '22px 24px',
    boxSizing: 'border-box',
    flexShrink: 0,
  }

  const decorCircle1 = {
    position: 'absolute', width: 160, height: 160, borderRadius: '50%',
    background: t.accentColor, opacity: 0.06,
    top: -60, right: -40,
  }
  const decorCircle2 = {
    position: 'absolute', width: 100, height: 100, borderRadius: '50%',
    background: t.accentColor, opacity: 0.08,
    bottom: -30, left: 100,
  }

  return (
    <div style={cardStyle}>
      <div style={decorCircle1} />
      <div style={decorCircle2} />

      {/* Top row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {hasPhoto ? (
            <img src={form.photo} alt="profile"
              style={{ width: 50, height: 50, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${t.accentColor}` }} />
          ) : (
            <div style={{
              width: 50, height: 50, borderRadius: '50%', background: t.accentColor + '33',
              border: `2px solid ${t.accentColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <User size={22} color={t.accentColor} />
            </div>
          )}
          <div>
            <div style={{ fontSize: '17px', fontWeight: 700, color: t.namColor, fontFamily: 'Arial, sans-serif', lineHeight: 1.2 }}>
              {form.name || 'Your Name'}
            </div>
            {form.title && (
              <div style={{ fontSize: '11px', color: t.accentColor, fontFamily: 'Arial, sans-serif', marginTop: '2px', fontWeight: 600 }}>
                {form.title}
              </div>
            )}
            {form.company && (
              <div style={{ fontSize: '11px', color: t.textColor, fontFamily: 'Arial, sans-serif', marginTop: '1px' }}>
                {form.company}
              </div>
            )}
          </div>
        </div>

        {/* QR Code */}
        {qrDataUrl && (
          <img src={qrDataUrl} alt="QR Code"
            style={{ width: 52, height: 52, borderRadius: '6px', background: t.qrBg, padding: '3px', boxSizing: 'border-box' }} />
        )}
      </div>

      {/* Bottom contact row */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ width: '100%', height: '1px', background: t.accentColor, opacity: 0.3, marginBottom: '10px' }} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>
          {form.email && (
            <div style={{ fontSize: '10px', color: t.textColor, fontFamily: 'Arial, sans-serif' }}>
              <span style={{ color: t.accentColor }}>@</span> {form.email}
            </div>
          )}
          {form.phone && (
            <div style={{ fontSize: '10px', color: t.textColor, fontFamily: 'Arial, sans-serif' }}>
              <span style={{ color: t.accentColor }}>&#9743;</span> {form.phone}
            </div>
          )}
          {form.website && (
            <div style={{ fontSize: '10px', color: t.textColor, fontFamily: 'Arial, sans-serif' }}>
              <span style={{ color: t.accentColor }}>&#127760;</span> {form.website.replace(/^https?:\/\//, '')}
            </div>
          )}
          {form.linkedin && (
            <div style={{ fontSize: '10px', color: t.textColor, fontFamily: 'Arial, sans-serif' }}>
              <span style={{ color: t.accentColor }}>in</span> LinkedIn
            </div>
          )}
          {form.twitter && (
            <div style={{ fontSize: '10px', color: t.textColor, fontFamily: 'Arial, sans-serif' }}>
              <span style={{ color: t.accentColor }}>&#120143;</span> {form.twitter}
            </div>
          )}
          {form.github && (
            <div style={{ fontSize: '10px', color: t.textColor, fontFamily: 'Arial, sans-serif' }}>
              <span style={{ color: t.accentColor }}>&#9670;</span> {form.github.replace(/^https?:\/\/(www\.)?github\.com\//, '')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function DigitalBusinessCard() {
  const [form, setForm] = useState({
    name: '', title: '', company: '', email: '', phone: '',
    website: '', linkedin: '', twitter: '', github: '', photo: '',
  })
  const [theme, setTheme] = useState('Dark')
  const [qrDataUrl, setQrDataUrl] = useState('')
  const fileRef = useRef(null)
  const cardRef = useRef(null)

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  const vcard = buildVCard(form)

  useEffect(() => {
    const t = THEMES[theme]
    QRCode.toDataURL(vcard || 'https://getfeedio.com', {
      width: 200,
      margin: 1,
      color: { dark: t.qrFg, light: t.qrBg },
    }).then(setQrDataUrl).catch(() => {})
  }, [vcard, theme])

  const handlePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setForm(f => ({ ...f, photo: ev.target.result }))
    reader.readAsDataURL(file)
  }

  const handleDownloadVcf = () => {
    const blob = new Blob([vcard], { type: 'text/vcard' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `${form.name || 'contact'}.vcf`; a.click()
    URL.revokeObjectURL(url)
  }

  const handleDownloadPng = () => {
    const t = THEMES[theme]
    const W = 680, H = 430
    const canvas = document.createElement('canvas')
    canvas.width = W; canvas.height = H
    const ctx = canvas.getContext('2d')

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, W, H)
    const colors = theme === 'Dark' ? ['#1a1a2e', '#16213e', '#0f3460']
      : theme === 'Blue' ? ['#2b6cb0', '#2c5282', '#1a365d']
      : theme === 'Light' ? ['#ffffff', '#f7fafc', '#edf2f7']
      : ['#f9f9f9', '#ececec', '#e2e2e2']

    grad.addColorStop(0, colors[0])
    grad.addColorStop(0.5, colors[1])
    grad.addColorStop(1, colors[2])

    // Rounded rect clip
    const r = 24
    ctx.beginPath()
    ctx.moveTo(r, 0); ctx.lineTo(W - r, 0); ctx.quadraticCurveTo(W, 0, W, r)
    ctx.lineTo(W, H - r); ctx.quadraticCurveTo(W, H, W - r, H)
    ctx.lineTo(r, H); ctx.quadraticCurveTo(0, H, 0, H - r)
    ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0)
    ctx.closePath(); ctx.fillStyle = colors[0]; ctx.fill()
    ctx.clip()

    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)

    // Decorative circles
    ctx.beginPath(); ctx.arc(W - 80, -120, 320, 0, Math.PI * 2)
    ctx.fillStyle = t.accentColor + '0f'; ctx.fill()
    ctx.beginPath(); ctx.arc(200, H + 60, 200, 0, Math.PI * 2)
    ctx.fillStyle = t.accentColor + '14'; ctx.fill()

    // Profile photo or circle
    const photoX = 44, photoY = 44, photoR = 50
    if (form.photo) {
      const img = new window.Image()
      img.onload = () => {
        ctx.save()
        ctx.beginPath(); ctx.arc(photoX + photoR, photoY + photoR, photoR, 0, Math.PI * 2)
        ctx.clip(); ctx.drawImage(img, photoX, photoY, photoR * 2, photoR * 2)
        ctx.restore()
        ctx.beginPath(); ctx.arc(photoX + photoR, photoY + photoR, photoR, 0, Math.PI * 2)
        ctx.strokeStyle = t.accentColor; ctx.lineWidth = 3; ctx.stroke()
        drawText(ctx, t, W, H, qrDataUrl, form, photoX, photoY, photoR)
        const link = document.createElement('a')
        link.href = canvas.toDataURL('image/png')
        link.download = `${form.name || 'business-card'}.png`; link.click()
      }
      img.src = form.photo
    } else {
      ctx.beginPath(); ctx.arc(photoX + photoR, photoY + photoR, photoR, 0, Math.PI * 2)
      ctx.fillStyle = t.accentColor + '33'; ctx.fill()
      ctx.strokeStyle = t.accentColor; ctx.lineWidth = 3; ctx.stroke()
      drawText(ctx, t, W, H, qrDataUrl, form, photoX, photoY, photoR)
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      link.download = `${form.name || 'business-card'}.png`; link.click()
    }

    function drawText(ctx, t, W, H, qrDataUrl, form, photoX, photoY, photoR) {
      const textX = photoX + photoR * 2 + 20
      ctx.fillStyle = t.namColor
      ctx.font = 'bold 28px Arial'
      ctx.fillText(form.name || 'Your Name', textX, photoY + 32)

      if (form.title) {
        ctx.fillStyle = t.accentColor; ctx.font = 'bold 16px Arial'
        ctx.fillText(form.title, textX, photoY + 56)
      }
      if (form.company) {
        ctx.fillStyle = t.textColor; ctx.font = '15px Arial'
        ctx.fillText(form.company, textX, photoY + 76)
      }

      // Divider
      ctx.strokeStyle = t.accentColor; ctx.globalAlpha = 0.3; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(44, H - 80); ctx.lineTo(W - 44, H - 80); ctx.stroke()
      ctx.globalAlpha = 1

      // Contact info
      ctx.font = '14px Arial'; ctx.fillStyle = t.textColor
      const contacts = []
      if (form.email) contacts.push(`@ ${form.email}`)
      if (form.phone) contacts.push(`\u260E ${form.phone}`)
      if (form.website) contacts.push(`\u{1F310} ${form.website.replace(/^https?:\/\//, '')}`)
      if (form.github) contacts.push(`\u25C6 ${form.github.replace(/^https?:\/\/(www\.)?github\.com\//, '')}`)

      let cx = 44
      contacts.forEach((c, i) => {
        ctx.fillStyle = t.textColor
        ctx.fillText(c, cx, H - 52)
        cx += ctx.measureText(c).width + 24
      })

      // QR code
      if (qrDataUrl) {
        const qrImg = new window.Image()
        qrImg.onload = () => {
          const qrX = W - 144, qrY = 36, qrS = 100
          ctx.fillStyle = t.qrBg; ctx.roundRect?.(qrX - 6, qrY - 6, qrS + 12, qrS + 12, 8)
          ctx.fillRect(qrX - 6, qrY - 6, qrS + 12, qrS + 12)
          ctx.drawImage(qrImg, qrX, qrY, qrS, qrS)
        }
        qrImg.src = qrDataUrl
      }
    }
  }

  const inputStyle = {
    width: '100%', padding: '9px 12px', borderRadius: 'var(--radius)',
    border: '1px solid var(--border)', background: 'var(--surface-2)',
    color: 'var(--text)', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
  }
  const labelStyle = {
    fontSize: '12px', fontWeight: 600, color: 'var(--text-2)',
    display: 'block', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.4px',
  }
  const fieldStyle = { display: 'flex', flexDirection: 'column', gap: '4px' }
  const rowStyle = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }

  return (
    <ToolWrapper slug="digital-business-card">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px', alignItems: 'start' }}>

        {/* LEFT: Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

          <div style={rowStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Name</label>
              <input style={inputStyle} placeholder="Jane Smith" value={form.name} onChange={set('name')} />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Title</label>
              <input style={inputStyle} placeholder="Product Manager" value={form.title} onChange={set('title')} />
            </div>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Company</label>
            <input style={inputStyle} placeholder="Acme Corp" value={form.company} onChange={set('company')} />
          </div>

          <div style={rowStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Email</label>
              <input style={inputStyle} type="email" placeholder="jane@acme.com" value={form.email} onChange={set('email')} />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Phone</label>
              <input style={inputStyle} placeholder="+1 555 000 0000" value={form.phone} onChange={set('phone')} />
            </div>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Website</label>
            <input style={inputStyle} placeholder="https://janesmtih.com" value={form.website} onChange={set('website')} />
          </div>

          <div style={rowStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>LinkedIn</label>
              <input style={inputStyle} placeholder="linkedin.com/in/jane" value={form.linkedin} onChange={set('linkedin')} />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Twitter / X</label>
              <input style={inputStyle} placeholder="@janesmith" value={form.twitter} onChange={set('twitter')} />
            </div>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>GitHub</label>
            <input style={inputStyle} placeholder="github.com/janesmith" value={form.github} onChange={set('github')} />
          </div>

          {/* Photo upload */}
          <div style={fieldStyle}>
            <label style={labelStyle}>Profile Photo</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {form.photo
                ? <img src={form.photo} alt="profile" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border)' }} />
                : <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--surface-2)', border: '2px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Image size={18} color="var(--text-3)" />
                  </div>
              }
              <button onClick={() => fileRef.current.click()} style={{
                padding: '7px 13px', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
                background: 'var(--surface-2)', color: 'var(--text-2)', fontSize: '13px', cursor: 'pointer',
              }}>
                {form.photo ? 'Change' : 'Upload photo'}
              </button>
              {form.photo && (
                <button onClick={() => setForm(f => ({ ...f, photo: '' }))} style={{
                  padding: '7px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
                  background: 'transparent', color: 'var(--text-3)', fontSize: '12px', cursor: 'pointer',
                }}>Remove</button>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
            </div>
          </div>

          {/* Theme selector */}
          <div style={fieldStyle}>
            <label style={labelStyle}>Card Theme</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {Object.keys(THEMES).map(t => {
                const colors = {
                  Dark: '#1a1a2e', Light: '#f7fafc', Blue: '#2b6cb0', Minimal: '#ececec'
                }
                return (
                  <button key={t} onClick={() => setTheme(t)} style={{
                    display: 'flex', alignItems: 'center', gap: '7px',
                    padding: '7px 13px', borderRadius: 'var(--radius)',
                    border: `1.5px solid ${theme === t ? 'var(--brand)' : 'var(--border)'}`,
                    background: theme === t ? 'var(--brand-dim)' : 'var(--surface-2)',
                    color: theme === t ? 'var(--brand)' : 'var(--text-2)',
                    fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                    transition: 'all 150ms ease',
                  }}>
                    <div style={{ width: 14, height: 14, borderRadius: '3px', background: colors[t], border: '1px solid var(--border)', flexShrink: 0 }} />
                    {t}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', position: 'sticky', top: '24px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            Card Preview (85mm × 54mm)
          </div>

          {/* Card */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <CardPreview form={form} theme={theme} qrDataUrl={qrDataUrl} />
          </div>

          {/* QR standalone */}
          {qrDataUrl && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '14px',
              padding: '14px 16px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'var(--surface-2)',
            }}>
              <img src={qrDataUrl} alt="QR Code" style={{ width: 64, height: 64, borderRadius: '6px' }} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', marginBottom: '3px' }}>QR Code</div>
                <div style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: 1.5 }}>
                  Scan to save contact via vCard. Updates live as you type.
                </div>
              </div>
            </div>
          )}

          {/* vCard preview */}
          <details style={{ borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
            <summary style={{
              padding: '10px 14px', background: 'var(--surface-2)', cursor: 'pointer',
              fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', userSelect: 'none',
            }}>
              vCard 3.0 Preview
            </summary>
            <pre style={{
              margin: 0, padding: '12px 14px',
              fontSize: '11.5px', color: 'var(--text-2)', fontFamily: 'var(--font-mono, monospace)',
              background: 'var(--surface)', lineHeight: 1.6, overflowX: 'auto',
            }}>
              {vcard}
            </pre>
          </details>

          {/* Download buttons */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button onClick={handleDownloadPng} style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
              padding: '10px 16px', borderRadius: 'var(--radius)', border: 'none',
              background: 'var(--brand)', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            }}>
              <Download size={15} /> Download card PNG
            </button>
            <button onClick={handleDownloadVcf} style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
              padding: '10px 16px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'var(--surface-2)',
              color: 'var(--text)', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            }}>
              <Share2 size={15} /> Download contact (.vcf)
            </button>
          </div>
        </div>
      </div>
    </ToolWrapper>
  )
}
