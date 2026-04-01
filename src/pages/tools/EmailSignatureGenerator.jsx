import React, { useState, useRef } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import {
  User, Briefcase, Building2, Phone, Mail, Globe, Linkedin, Twitter,
  Copy, Download, ChevronDown, ChevronUp, Check, Image
} from 'lucide-react'

const TEMPLATES = ['Modern', 'Classic', 'Minimal', 'Bold']

function buildSignatureHTML(data, template, accentColor) {
  const { name, title, company, phone, email, website, linkedin, twitter, photo } = data

  const photoCell = photo
    ? `<td style="padding-right:16px;vertical-align:top;">
        <img src="${photo}" width="72" height="72" style="width:72px;height:72px;border-radius:${template === 'Bold' ? '4px' : '50%'};object-fit:cover;display:block;" />
       </td>`
    : ''

  const divider = template === 'Classic'
    ? `<td style="width:1px;background:${accentColor};padding:0;margin:0;" width="1">&nbsp;</td><td width="12">&nbsp;</td>`
    : ''

  const linkStyle = `color:${accentColor};text-decoration:none;`
  const nameStyle = template === 'Bold'
    ? `font-size:18px;font-weight:800;color:#111111;font-family:Arial,sans-serif;letter-spacing:-0.3px;`
    : `font-size:16px;font-weight:700;color:#111111;font-family:Arial,sans-serif;`

  const titleStyle = `font-size:13px;color:#666666;font-family:Arial,sans-serif;margin-top:2px;`
  const companyStyle = template === 'Bold'
    ? `font-size:12px;font-weight:700;color:${accentColor};font-family:Arial,sans-serif;text-transform:uppercase;letter-spacing:0.5px;margin-top:1px;`
    : `font-size:13px;color:${accentColor};font-family:Arial,sans-serif;margin-top:1px;font-weight:600;`

  const contactStyle = `font-size:12px;color:#555555;font-family:Arial,sans-serif;`

  const borderTop = template === 'Modern'
    ? `border-top:3px solid ${accentColor};padding-top:10px;margin-top:8px;`
    : template === 'Bold'
    ? `border-left:4px solid ${accentColor};padding-left:10px;margin-top:8px;`
    : ''

  const contacts = [
    phone && `<span style="${contactStyle}">&#128222; <a href="tel:${phone}" style="${linkStyle}">${phone}</a></span>`,
    email && `<span style="${contactStyle}">&#9993; <a href="mailto:${email}" style="${linkStyle}">${email}</a></span>`,
    website && `<span style="${contactStyle}">&#127760; <a href="${website.startsWith('http') ? website : 'https://' + website}" style="${linkStyle}">${website.replace(/^https?:\/\//, '')}</a></span>`,
    linkedin && `<span style="${contactStyle}">in <a href="${linkedin.startsWith('http') ? linkedin : 'https://' + linkedin}" style="${linkStyle}">LinkedIn</a></span>`,
    twitter && `<span style="${contactStyle}">&#120143; <a href="${twitter.startsWith('http') ? twitter : 'https://twitter.com/' + twitter.replace('@', '')}" style="${linkStyle}">${twitter.startsWith('@') ? twitter : '@' + twitter}</a></span>`,
  ].filter(Boolean)

  const infoBlock = `
    <div style="${borderTop}">
      ${name ? `<div style="${nameStyle}">${name}</div>` : ''}
      ${title ? `<div style="${titleStyle}">${title}</div>` : ''}
      ${company ? `<div style="${companyStyle}">${company}</div>` : ''}
      ${contacts.length ? `<div style="margin-top:8px;display:flex;flex-direction:column;gap:3px;">${contacts.join('')}</div>` : ''}
    </div>
  `

  return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,sans-serif;max-width:480px;">
  <tr>
    ${photoCell}
    ${divider}
    <td style="vertical-align:top;">
      ${infoBlock}
    </td>
  </tr>
</table>`
}

function TemplatePill({ name, selected, accentColor, onClick }) {
  const colors = {
    Modern: { border: 'var(--border)', accent: accentColor },
    Classic: { border: 'var(--border)', accent: accentColor },
    Minimal: { border: 'var(--border)', accent: accentColor },
    Bold: { border: 'var(--border)', accent: accentColor },
  }
  return (
    <button onClick={onClick} style={{
      padding: '6px 14px',
      borderRadius: 'var(--radius)',
      border: `1.5px solid ${selected ? accentColor : 'var(--border)'}`,
      background: selected ? accentColor + '18' : 'var(--surface-2)',
      color: selected ? accentColor : 'var(--text-2)',
      fontSize: '13px', fontWeight: 600, cursor: 'pointer',
      transition: 'all 150ms ease',
    }}>
      {name}
    </button>
  )
}

const ACCORDION_ITEMS = [
  {
    title: 'How to add to Gmail',
    content: `1. Open Gmail → Settings (gear icon) → "See all settings"\n2. Go to the "General" tab\n3. Scroll to "Signature" section → Create New\n4. Click the "<>" (HTML) button in the signature editor\n5. Paste the copied HTML code → Save Changes`,
  },
  {
    title: 'How to add to Outlook',
    content: `1. Open Outlook → File → Options → Mail → Signatures\n2. Click "New" and name your signature\n3. In the editor, click "Edit Source" or use File > Save As HTML\n4. Paste the HTML into a .htm file, then insert it\n5. Alternatively: copy the preview and paste directly into the editor (Outlook will preserve formatting)`,
  },
  {
    title: 'How to add to Apple Mail',
    content: `1. Open Mail → Preferences → Signatures\n2. Select your account → click "+" to add new signature\n3. Uncheck "Always match my default message font"\n4. In Finder, open: ~/Library/Mail/V10/MailData/Signatures/\n5. Replace the .mailsignature file content with your HTML\n6. Lock the file (Get Info → check Locked) to prevent Mail from overwriting it`,
  },
]

export default function EmailSignatureGenerator() {
  const [form, setForm] = useState({
    name: '', title: '', company: '', phone: '', email: '',
    website: '', linkedin: '', twitter: '', photo: '',
  })
  const [accentColor, setAccentColor] = useState('#2E7EEF')
  const [template, setTemplate] = useState('Modern')
  const [copied, setCopied] = useState(false)
  const [openAccordion, setOpenAccordion] = useState(null)
  const fileRef = useRef(null)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handlePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setForm((f) => ({ ...f, photo: ev.target.result }))
    reader.readAsDataURL(file)
  }

  const html = buildSignatureHTML(form, template, accentColor)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(html)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([`<!DOCTYPE html><html><body>${html}</body></html>`], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'email-signature.html'; a.click()
    URL.revokeObjectURL(url)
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
    <ToolWrapper slug="email-signature-generator">
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start',
      }}>
        {/* LEFT: Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Name & Title */}
          <div style={rowStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Full Name</label>
              <input style={inputStyle} placeholder="Jane Smith" value={form.name} onChange={set('name')} />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Job Title</label>
              <input style={inputStyle} placeholder="Product Manager" value={form.title} onChange={set('title')} />
            </div>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Company</label>
            <input style={inputStyle} placeholder="Acme Corp" value={form.company} onChange={set('company')} />
          </div>

          <div style={rowStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Phone</label>
              <input style={inputStyle} placeholder="+1 555 000 0000" value={form.phone} onChange={set('phone')} />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Email</label>
              <input style={inputStyle} placeholder="jane@acme.com" value={form.email} onChange={set('email')} />
            </div>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Website</label>
            <input style={inputStyle} placeholder="https://acme.com" value={form.website} onChange={set('website')} />
          </div>

          <div style={rowStyle}>
            <div style={fieldStyle}>
              <label style={labelStyle}>LinkedIn URL</label>
              <input style={inputStyle} placeholder="linkedin.com/in/jane" value={form.linkedin} onChange={set('linkedin')} />
            </div>
            <div style={fieldStyle}>
              <label style={labelStyle}>Twitter / X</label>
              <input style={inputStyle} placeholder="@janesmith" value={form.twitter} onChange={set('twitter')} />
            </div>
          </div>

          {/* Photo upload */}
          <div style={fieldStyle}>
            <label style={labelStyle}>Profile Photo</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {form.photo
                ? <img src={form.photo} alt="profile" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border)' }} />
                : <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--surface-2)', border: '2px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Image size={20} color="var(--text-3)" />
                  </div>
              }
              <button onClick={() => fileRef.current.click()} style={{
                padding: '8px 14px', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
                background: 'var(--surface-2)', color: 'var(--text-2)', fontSize: '13px', cursor: 'pointer',
              }}>
                {form.photo ? 'Change photo' : 'Upload photo'}
              </button>
              {form.photo && (
                <button onClick={() => setForm(f => ({ ...f, photo: '' }))} style={{
                  padding: '8px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
                  background: 'transparent', color: 'var(--text-3)', fontSize: '12px', cursor: 'pointer',
                }}>Remove</button>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
            </div>
          </div>

          {/* Accent color */}
          <div style={fieldStyle}>
            <label style={labelStyle}>Accent Color</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)}
                style={{ width: 36, height: 36, border: 'none', padding: 0, cursor: 'pointer', background: 'none', borderRadius: 'var(--radius)' }} />
              <input style={{ ...inputStyle, width: '130px' }} value={accentColor} onChange={(e) => setAccentColor(e.target.value)} maxLength={7} />
              <div style={{ display: 'flex', gap: '6px' }}>
                {['#2E7EEF', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'].map(c => (
                  <button key={c} onClick={() => setAccentColor(c)} style={{
                    width: 24, height: 24, borderRadius: '50%', background: c, border: accentColor === c ? '2px solid var(--text)' : '2px solid transparent', cursor: 'pointer',
                  }} />
                ))}
              </div>
            </div>
          </div>

          {/* Template */}
          <div style={fieldStyle}>
            <label style={labelStyle}>Template Style</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {TEMPLATES.map(t => (
                <TemplatePill key={t} name={t} selected={template === t} accentColor={accentColor} onClick={() => setTemplate(t)} />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'sticky', top: '24px' }}>
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden',
          }}>
            {/* Email chrome */}
            <div style={{ background: 'var(--surface-2)', padding: '10px 16px', borderBottom: '1px solid var(--border)', display: 'flex', gap: '6px', alignItems: 'center' }}>
              {['#FF5F57', '#FEBC2E', '#28C840'].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
              <span style={{ fontSize: '12px', color: 'var(--text-3)', marginLeft: '8px' }}>Email Preview</span>
            </div>

            {/* Fake email body */}
            <div style={{ padding: '20px', background: '#ffffff' }}>
              <div style={{ fontSize: '13px', color: '#555', marginBottom: '4px', fontFamily: 'Arial, sans-serif' }}>Hi there,</div>
              <div style={{ fontSize: '13px', color: '#555', marginBottom: '4px', fontFamily: 'Arial, sans-serif' }}>Looking forward to connecting with you.</div>
              <div style={{ fontSize: '13px', color: '#555', marginBottom: '20px', fontFamily: 'Arial, sans-serif' }}>Best regards,</div>
              <div dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={handleCopy} style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              padding: '10px 16px', borderRadius: 'var(--radius)', border: 'none',
              background: copied ? 'var(--brand-dim)' : 'var(--brand)', color: '#fff',
              fontSize: '14px', fontWeight: 600, cursor: 'pointer', transition: 'all 150ms ease',
            }}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied!' : 'Copy HTML'}
            </button>
            <button onClick={handleDownload} style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              padding: '10px 16px', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)',
              fontSize: '14px', fontWeight: 600, cursor: 'pointer',
            }}>
              <Download size={16} />
              Download HTML
            </button>
          </div>

          {/* Accordion */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {ACCORDION_ITEMS.map((item, i) => (
              <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                <button onClick={() => setOpenAccordion(openAccordion === i ? null : i)} style={{
                  width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '11px 14px', background: 'var(--surface-2)', border: 'none', cursor: 'pointer',
                  color: 'var(--text)', fontSize: '13px', fontWeight: 600,
                }}>
                  {item.title}
                  {openAccordion === i ? <ChevronUp size={16} color="var(--text-3)" /> : <ChevronDown size={16} color="var(--text-3)" />}
                </button>
                {openAccordion === i && (
                  <div style={{
                    padding: '12px 14px', background: 'var(--surface)', fontSize: '13px',
                    color: 'var(--text-2)', lineHeight: 1.7, whiteSpace: 'pre-line',
                    borderTop: '1px solid var(--border)',
                  }}>
                    {item.content}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </ToolWrapper>
  )
}
