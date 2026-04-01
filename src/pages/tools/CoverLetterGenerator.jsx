import React, { useState, useEffect } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Copy, Download, FileText, Zap, RefreshCw } from 'lucide-react'

const TONES = ['Professional', 'Friendly', 'Enthusiastic']

function buildCoverLetter({ name, email, phone, jobTitle, company, hiringManager, skills, yearsExp, achievement, tone }) {
  const skillList = skills.split(',').map(s => s.trim()).filter(Boolean)
  const skillStr = skillList.length > 1
    ? skillList.slice(0, -1).join(', ') + ', and ' + skillList[skillList.length - 1]
    : skillList[0] || 'relevant skills'

  const greeting = hiringManager
    ? `Dear ${hiringManager},`
    : 'Dear Hiring Manager,'

  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const intros = {
    Professional: `I am writing to express my interest in the ${jobTitle} position at ${company}. With ${yearsExp} year${yearsExp !== '1' ? 's' : ''} of professional experience and a strong foundation in ${skillStr}, I am confident in my ability to make a meaningful contribution to your team.`,
    Friendly: `I came across the ${jobTitle} opening at ${company} and couldn't be more excited — this role is exactly what I've been looking for! With ${yearsExp} year${yearsExp !== '1' ? 's' : ''} of hands-on experience in ${skillStr}, I believe I'd be a great fit for your team.`,
    Enthusiastic: `I am thrilled to apply for the ${jobTitle} role at ${company}! This opportunity aligns perfectly with my passion and ${yearsExp} year${yearsExp !== '1' ? 's' : ''} of experience across ${skillStr} — I cannot wait to bring my energy and expertise to your team!`,
  }

  const middles = {
    Professional: `Throughout my career, I have consistently delivered results. ${achievement ? `A notable example is: ${achievement}.` : ''} I take pride in approaching challenges methodically and collaborating effectively with cross-functional stakeholders to achieve business objectives.`,
    Friendly: `I've had some great wins along the way — ${achievement ? `including ${achievement}` : 'and I love tackling new challenges'}. I enjoy working closely with teams, sharing ideas, and making sure everyone's moving in the same direction.`,
    Enthusiastic: `I bring a results-driven mindset and genuine passion to everything I do. ${achievement ? `One of my proudest achievements: ${achievement}!` : ''} I thrive in fast-paced environments and I'm always looking for new ways to grow and add value.`,
  }

  const closings = {
    Professional: `I would welcome the opportunity to discuss how my background aligns with ${company}'s goals. Thank you for your time and consideration — I look forward to hearing from you.`,
    Friendly: `I'd love to chat more about how I can contribute to ${company}. Thanks so much for taking the time to read this — I'm looking forward to connecting!`,
    Enthusiastic: `I am eager to bring my skills and enthusiasm to ${company} and help drive amazing results together. Thank you for this incredible opportunity — I'd love to discuss further!`,
  }

  const contactLine = [email, phone].filter(Boolean).join(' | ')

  return [
    today,
    '',
    greeting,
    '',
    intros[tone],
    '',
    middles[tone],
    '',
    closings[tone],
    '',
    'Sincerely,',
    name || '[Your Name]',
    contactLine,
  ].join('\n')
}

function wordCount(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

export default function CoverLetterGenerator() {
  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    jobTitle: '', company: '', hiringManager: '',
    skills: '', yearsExp: '1', achievement: '',
  })
  const [tone, setTone] = useState('Professional')
  const [letter, setLetter] = useState('')
  const [copied, setCopied] = useState(false)

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  const generate = () => {
    setLetter(buildCoverLetter({ ...form, tone }))
  }

  const copy = () => {
    navigator.clipboard.writeText(letter).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const download = () => {
    const blob = new Blob([letter], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cover-letter-${form.company || 'company'}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const wc = wordCount(letter)

  const inputStyle = {
    width: '100%', padding: '9px 12px',
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', color: 'var(--text)',
    fontSize: '14px', outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 150ms ease',
  }

  const labelStyle = {
    fontSize: '12px', fontWeight: 600, color: 'var(--text-2)',
    display: 'block', marginBottom: '5px',
  }

  const fieldRow = (label, field, placeholder, type = 'text', opts = {}) => (
    <div>
      <label style={labelStyle}>{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={form[field]}
        onChange={e => set(field, e.target.value)}
        style={inputStyle}
        {...opts}
      />
    </div>
  )

  return (
    <ToolWrapper slug="cover-letter-generator">
      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '20px', alignItems: 'start' }}>

        {/* LEFT: Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Personal info */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '16px',
            display: 'flex', flexDirection: 'column', gap: '12px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Your Info
            </div>
            {fieldRow('Full Name', 'name', 'Jane Smith')}
            {fieldRow('Email', 'email', 'jane@email.com', 'email')}
            {fieldRow('Phone', 'phone', '+1 555 000 0000', 'tel')}
          </div>

          {/* Job info */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '16px',
            display: 'flex', flexDirection: 'column', gap: '12px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Job Details
            </div>
            {fieldRow('Job Title', 'jobTitle', 'Senior Frontend Developer')}
            {fieldRow('Company Name', 'company', 'Acme Corp')}
            {fieldRow('Hiring Manager (optional)', 'hiringManager', 'Mr. John Doe')}
          </div>

          {/* Skills & exp */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '16px',
            display: 'flex', flexDirection: 'column', gap: '12px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Experience
            </div>
            <div>
              <label style={labelStyle}>Key Skills (comma-separated)</label>
              <input
                placeholder="React, TypeScript, Node.js"
                value={form.skills}
                onChange={e => set('skills', e.target.value)}
                style={inputStyle}
              />
            </div>
            {fieldRow('Years of Experience', 'yearsExp', '3', 'number', { min: 0, max: 50 })}
            <div>
              <label style={labelStyle}>Achievement Highlight</label>
              <textarea
                placeholder="Increased app performance by 40% resulting in 15% higher conversion."
                value={form.achievement}
                onChange={e => set('achievement', e.target.value)}
                rows={3}
                style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit', lineHeight: '1.5' }}
              />
            </div>
          </div>

          {/* Tone */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '16px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>
              Tone
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {TONES.map(t => (
                <button key={t} onClick={() => setTone(t)} style={{
                  flex: 1, padding: '8px 4px', borderRadius: 'var(--radius)',
                  border: `1px solid ${tone === t ? 'var(--brand)' : 'var(--border)'}`,
                  background: tone === t ? 'var(--brand-dim)' : 'transparent',
                  color: tone === t ? 'var(--brand)' : 'var(--text-2)',
                  fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <button onClick={generate} style={{
            padding: '12px', borderRadius: 'var(--radius-lg)',
            background: 'var(--brand)', border: 'none',
            color: '#fff', fontSize: '14px', fontWeight: 700,
            cursor: 'pointer', display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: '8px',
            transition: 'opacity 150ms ease',
          }}>
            <Zap size={16} /> Generate Cover Letter
          </button>
        </div>

        {/* RIGHT: Output */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '16px',
          display: 'flex', flexDirection: 'column', gap: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={15} color="var(--brand)" />
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)' }}>Cover Letter</span>
              {letter && (
                <span style={{ fontSize: '11px', color: 'var(--text-3)', background: 'var(--surface-2)', padding: '2px 8px', borderRadius: '20px', border: '1px solid var(--border)' }}>
                  {wc} words
                </span>
              )}
            </div>
            {letter && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={copy} style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  padding: '6px 12px', borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)', background: 'var(--surface-2)',
                  color: copied ? 'var(--brand)' : 'var(--text-2)',
                  fontSize: '12px', cursor: 'pointer', fontWeight: 500,
                  transition: 'all 150ms ease',
                }}>
                  <Copy size={12} /> {copied ? 'Copied!' : 'Copy'}
                </button>
                <button onClick={download} style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  padding: '6px 12px', borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)', background: 'var(--surface-2)',
                  color: 'var(--text-2)', fontSize: '12px', cursor: 'pointer', fontWeight: 500,
                }}>
                  <Download size={12} /> Download .txt
                </button>
              </div>
            )}
          </div>

          {!letter ? (
            <div style={{
              minHeight: '480px', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: '12px',
              color: 'var(--text-3)', textAlign: 'center',
            }}>
              <FileText size={40} color="var(--border)" />
              <p style={{ margin: 0, fontSize: '14px' }}>Fill in your details and click Generate</p>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-3)' }}>Your cover letter will appear here, ready to edit</p>
            </div>
          ) : (
            <textarea
              value={letter}
              onChange={e => setLetter(e.target.value)}
              style={{
                width: '100%', minHeight: '520px',
                padding: '16px', background: 'var(--surface-2)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                color: 'var(--text)', fontSize: '14px', lineHeight: '1.75',
                outline: 'none', resize: 'vertical', fontFamily: 'Georgia, serif',
                boxSizing: 'border-box',
              }}
            />
          )}
        </div>
      </div>
    </ToolWrapper>
  )
}
