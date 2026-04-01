import React, { useState, useEffect, useRef, useCallback } from 'react'
import { jsPDF } from 'jspdf'
import {
  Plus, Trash2, Download, ChevronDown, ChevronUp,
  ZoomIn, ZoomOut, X, BarChart2, User, Briefcase,
  GraduationCap, Wrench, FolderOpen, FileText
} from 'lucide-react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { useToolUsage } from '@/hooks/useToolUsage'

const LS_KEY = 'gf_resume_builder'

const EMPTY_EXP = () => ({ id: Date.now() + Math.random(), title: '', company: '', startDate: '', endDate: '', present: false, description: '' })
const EMPTY_EDU = () => ({ id: Date.now() + Math.random(), degree: '', school: '', year: '', gpa: '' })
const EMPTY_PROJ = () => ({ id: Date.now() + Math.random(), name: '', description: '', url: '' })

const DEFAULT_DATA = {
  personal: { name: '', email: '', phone: '', location: '', linkedin: '', website: '' },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
  template: 'modern',
}

function loadData() {
  try { return { ...DEFAULT_DATA, ...JSON.parse(localStorage.getItem(LS_KEY) || '{}') } } catch { return DEFAULT_DATA }
}

/* ── Section wrapper ─────────────────────────────── */
function Section({ icon: Icon, title, children }) {
  const [open, setOpen] = useState(true)
  return (
    <div style={{ marginBottom: '16px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 14px', background: 'var(--surface-2)', border: 'none', cursor: 'pointer',
          color: 'var(--text)', fontWeight: 600, fontSize: '14px',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Icon size={15} color="var(--brand)" />
          {title}
        </span>
        {open ? <ChevronUp size={14} color="var(--text-3)" /> : <ChevronDown size={14} color="var(--text-3)" />}
      </button>
      {open && <div style={{ padding: '14px' }}>{children}</div>}
    </div>
  )
}

/* ── Field ───────────────────────────────────────── */
function Field({ label, value, onChange, type = 'text', placeholder = '', rows }) {
  const style = {
    width: '100%', padding: '8px 10px', borderRadius: 'var(--radius)',
    border: '1px solid var(--border)', background: 'var(--surface)',
    color: 'var(--text)', fontSize: '13px', outline: 'none', boxSizing: 'border-box',
    resize: rows ? 'vertical' : undefined, fontFamily: 'inherit',
  }
  return (
    <div style={{ marginBottom: '10px' }}>
      {label && <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-2)', marginBottom: '4px', fontWeight: 500 }}>{label}</label>}
      {rows
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows} style={style} />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={style} />
      }
    </div>
  )
}

/* ── ATS Score ───────────────────────────────────── */
function calcAts(data) {
  let score = 0
  const p = data.personal
  if (p.name) score += 10
  if (p.email) score += 8
  if (p.phone) score += 7
  if (p.location) score += 5
  if (p.linkedin) score += 5
  if (data.summary.length > 50) score += 15
  if (data.experience.length > 0) score += 15
  if (data.experience.length > 1) score += 5
  if (data.education.length > 0) score += 10
  if (data.skills.length >= 5) score += 10
  if (data.skills.length >= 10) score += 5
  if (data.projects.length > 0) score += 5
  return Math.min(score, 100)
}

/* ── Resume Preview ──────────────────────────────── */
function ResumePreview({ data, zoom, template }) {
  const colors = {
    modern: { accent: '#2563eb', header: '#1e3a5f', line: '#2563eb' },
    classic: { accent: '#1a1a1a', header: '#1a1a1a', line: '#666' },
    minimal: { accent: '#059669', header: '#064e3b', line: '#059669' },
  }
  const c = colors[template] || colors.modern
  const scale = zoom / 100
  const W = 680

  return (
    <div style={{ overflow: 'auto', maxHeight: '70vh' }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top center', width: W, margin: '0 auto' }}>
        <div style={{ width: W, background: '#fff', padding: '48px 52px', fontFamily: 'Georgia, serif', color: '#1a1a1a', minHeight: '900px', boxSizing: 'border-box' }}>
          {/* Name */}
          <div style={{ textAlign: template === 'modern' ? 'left' : 'center', marginBottom: '6px' }}>
            <div style={{ fontSize: '30px', fontWeight: 700, color: c.header, letterSpacing: '-0.5px', fontFamily: 'Arial, sans-serif' }}>
              {data.personal.name || 'Your Name'}
            </div>
          </div>
          {/* Contact row */}
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '12px', color: '#555',
            marginBottom: '20px', justifyContent: template === 'modern' ? 'flex-start' : 'center',
            fontFamily: 'Arial, sans-serif',
          }}>
            {data.personal.email && <span>{data.personal.email}</span>}
            {data.personal.phone && <span>· {data.personal.phone}</span>}
            {data.personal.location && <span>· {data.personal.location}</span>}
            {data.personal.linkedin && <span>· {data.personal.linkedin}</span>}
            {data.personal.website && <span>· {data.personal.website}</span>}
          </div>

          {/* Divider */}
          <div style={{ height: '2px', background: c.line, marginBottom: '18px', borderRadius: '2px' }} />

          {/* Summary */}
          {data.summary && (
            <div style={{ marginBottom: '20px' }}>
              <SectionHead label="Summary" color={c.accent} />
              <p style={{ fontSize: '13px', lineHeight: 1.7, color: '#333', margin: 0 }}>{data.summary}</p>
            </div>
          )}

          {/* Experience */}
          {data.experience.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <SectionHead label="Experience" color={c.accent} />
              {data.experience.map(exp => (
                <div key={exp.id} style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <div style={{ fontWeight: 700, fontSize: '14px', fontFamily: 'Arial, sans-serif' }}>{exp.title || 'Job Title'}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {exp.startDate}{exp.startDate && (exp.endDate || exp.present) ? ' – ' : ''}{exp.present ? 'Present' : exp.endDate}
                    </div>
                  </div>
                  <div style={{ fontSize: '13px', color: c.accent, marginBottom: '4px', fontFamily: 'Arial, sans-serif' }}>{exp.company}</div>
                  {exp.description && (
                    <div style={{ fontSize: '12.5px', lineHeight: 1.65, color: '#444', whiteSpace: 'pre-line' }}>{exp.description}</div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          {data.education.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <SectionHead label="Education" color={c.accent} />
              {data.education.map(edu => (
                <div key={edu.id} style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ fontWeight: 700, fontSize: '14px', fontFamily: 'Arial, sans-serif' }}>{edu.degree || 'Degree'}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{edu.year}</div>
                  </div>
                  <div style={{ fontSize: '13px', color: '#555' }}>
                    {edu.school}{edu.gpa ? ` · GPA: ${edu.gpa}` : ''}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Skills */}
          {data.skills.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <SectionHead label="Skills" color={c.accent} />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {data.skills.map(skill => (
                  <span key={skill} style={{
                    padding: '3px 10px', borderRadius: '20px', fontSize: '12px',
                    background: c.accent + '15', color: c.accent, border: `1px solid ${c.accent}40`,
                    fontFamily: 'Arial, sans-serif',
                  }}>{skill}</span>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {data.projects.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <SectionHead label="Projects" color={c.accent} />
              {data.projects.map(proj => (
                <div key={proj.id} style={{ marginBottom: '10px' }}>
                  <div style={{ fontWeight: 700, fontSize: '14px', fontFamily: 'Arial, sans-serif' }}>
                    {proj.name || 'Project Name'}
                    {proj.url && <span style={{ fontWeight: 400, fontSize: '12px', color: c.accent, marginLeft: '8px' }}>{proj.url}</span>}
                  </div>
                  {proj.description && <div style={{ fontSize: '12.5px', color: '#444', lineHeight: 1.6 }}>{proj.description}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function SectionHead({ label, color }) {
  return (
    <div style={{ marginBottom: '8px' }}>
      <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1.5px', color, textTransform: 'uppercase', fontFamily: 'Arial, sans-serif', marginBottom: '4px' }}>{label}</div>
      <div style={{ height: '1px', background: color + '40' }} />
    </div>
  )
}

/* ── PDF generation ──────────────────────────────── */
function generatePdf(data) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const PW = doc.internal.pageSize.getWidth()
  const margin = 48
  const maxW = PW - margin * 2
  let y = margin

  const addLine = (text, opts = {}) => {
    const { size = 11, bold = false, color = [30, 30, 30], indent = 0, lineGap = 4 } = opts
    doc.setFontSize(size)
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setTextColor(...color)
    const lines = doc.splitTextToSize(text || '', maxW - indent)
    lines.forEach(line => {
      if (y > doc.internal.pageSize.getHeight() - 48) { doc.addPage(); y = margin }
      doc.text(line, margin + indent, y)
      y += size * 1.4 + lineGap
    })
    return y
  }

  const hRule = (color = [37, 99, 235]) => {
    doc.setDrawColor(...color)
    doc.setLineWidth(1.5)
    doc.line(margin, y, PW - margin, y)
    y += 8
  }

  const sectionHead = (label) => {
    y += 10
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(37, 99, 235)
    doc.text(label.toUpperCase(), margin, y)
    y += 5
    doc.setDrawColor(37, 99, 235, 0.3)
    doc.setLineWidth(0.5)
    doc.line(margin, y, PW - margin, y)
    y += 8
  }

  // Name
  doc.setFontSize(24)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(30, 58, 95)
  doc.text(data.personal.name || 'Your Name', margin, y)
  y += 30

  // Contact
  const contactParts = [data.personal.email, data.personal.phone, data.personal.location, data.personal.linkedin, data.personal.website].filter(Boolean)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(80, 80, 80)
  doc.text(contactParts.join('  ·  '), margin, y)
  y += 14

  hRule()

  if (data.summary) {
    sectionHead('Summary')
    addLine(data.summary, { size: 10.5 })
  }

  if (data.experience.length > 0) {
    sectionHead('Experience')
    data.experience.forEach(exp => {
      addLine(`${exp.title || 'Job Title'}  —  ${exp.company || ''}`, { size: 11, bold: true })
      const dates = [exp.startDate, exp.present ? 'Present' : exp.endDate].filter(Boolean).join(' – ')
      if (dates) addLine(dates, { size: 9.5, color: [100, 100, 100], lineGap: 2 })
      if (exp.description) addLine(exp.description, { size: 10, indent: 8, lineGap: 2 })
      y += 6
    })
  }

  if (data.education.length > 0) {
    sectionHead('Education')
    data.education.forEach(edu => {
      addLine(`${edu.degree || 'Degree'}  —  ${edu.school || ''}${edu.gpa ? `  ·  GPA: ${edu.gpa}` : ''}`, { size: 11, bold: true })
      if (edu.year) addLine(edu.year, { size: 9.5, color: [100, 100, 100], lineGap: 2 })
      y += 4
    })
  }

  if (data.skills.length > 0) {
    sectionHead('Skills')
    addLine(data.skills.join('  ·  '), { size: 10.5 })
  }

  if (data.projects.length > 0) {
    sectionHead('Projects')
    data.projects.forEach(proj => {
      addLine(`${proj.name || 'Project'}${proj.url ? `  —  ${proj.url}` : ''}`, { size: 11, bold: true })
      if (proj.description) addLine(proj.description, { size: 10, indent: 8, lineGap: 2 })
      y += 4
    })
  }

  doc.save(`${(data.personal.name || 'resume').replace(/\s+/g, '_')}_resume.pdf`)
}

/* ── Main Component ──────────────────────────────── */
export default function ResumeBuilder() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('resume-builder')
  const [data, setData] = useState(loadData)
  const [zoom, setZoom] = useState(75)
  const [atsScore, setAtsScore] = useState(null)
  const [skillInput, setSkillInput] = useState('')
  const debounceRef = useRef(null)

  // Persist to localStorage with debounce
  const save = useCallback((d) => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => localStorage.setItem(LS_KEY, JSON.stringify(d)), 300)
  }, [])

  const update = (patch) => {
    const next = { ...data, ...patch }
    setData(next)
    save(next)
    recordUsage()
  }

  const updatePersonal = (field, val) => update({ personal: { ...data.personal, [field]: val } })

  // Experience
  const addExp = () => update({ experience: [...data.experience, EMPTY_EXP()] })
  const removeExp = (id) => update({ experience: data.experience.filter(e => e.id !== id) })
  const updateExp = (id, field, val) => update({ experience: data.experience.map(e => e.id === id ? { ...e, [field]: val } : e) })

  // Education
  const addEdu = () => update({ education: [...data.education, EMPTY_EDU()] })
  const removeEdu = (id) => update({ education: data.education.filter(e => e.id !== id) })
  const updateEdu = (id, field, val) => update({ education: data.education.map(e => e.id === id ? { ...e, [field]: val } : e) })

  // Skills
  const addSkill = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && skillInput.trim()) {
      e.preventDefault()
      const s = skillInput.trim().replace(/,$/, '')
      if (s && !data.skills.includes(s)) update({ skills: [...data.skills, s] })
      setSkillInput('')
    }
  }
  const removeSkill = (skill) => update({ skills: data.skills.filter(s => s !== skill) })

  // Projects
  const addProj = () => update({ projects: [...data.projects, EMPTY_PROJ()] })
  const removeProj = (id) => update({ projects: data.projects.filter(p => p.id !== id) })
  const updateProj = (id, field, val) => update({ projects: data.projects.map(p => p.id === id ? { ...p, [field]: val } : p) })

  const TEMPLATES = ['modern', 'classic', 'minimal']
  const TEMPLATE_COLORS = { modern: '#2563eb', classic: '#1a1a1a', minimal: '#059669' }

  const btnStyle = (active) => ({
    padding: '6px 14px', borderRadius: 'var(--radius)',
    border: `1px solid ${active ? 'var(--brand)' : 'var(--border)'}`,
    background: active ? 'var(--brand-dim)' : 'transparent',
    color: active ? 'var(--brand)' : 'var(--text-2)',
    fontSize: '12px', fontWeight: 600, cursor: 'pointer', transition: 'all 150ms',
  })

  return (
    <ToolWrapper slug="resume-builder">
      <div style={{ display: 'flex', gap: '20px', minHeight: '80vh' }}>

        {/* ── LEFT PANEL ── */}
        <div style={{ flex: '0 0 420px', overflowY: 'auto', maxHeight: '85vh', paddingRight: '4px' }}>

          {/* Personal */}
          <Section icon={User} title="Personal Info">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 10px' }}>
              <div style={{ gridColumn: '1/-1' }}>
                <Field label="Full Name" value={data.personal.name} onChange={v => updatePersonal('name', v)} placeholder="Jane Smith" />
              </div>
              <Field label="Email" value={data.personal.email} onChange={v => updatePersonal('email', v)} placeholder="jane@email.com" />
              <Field label="Phone" value={data.personal.phone} onChange={v => updatePersonal('phone', v)} placeholder="+1 234 567 8900" />
              <Field label="Location" value={data.personal.location} onChange={v => updatePersonal('location', v)} placeholder="New York, NY" />
              <Field label="LinkedIn URL" value={data.personal.linkedin} onChange={v => updatePersonal('linkedin', v)} placeholder="linkedin.com/in/jane" />
              <div style={{ gridColumn: '1/-1' }}>
                <Field label="Website URL" value={data.personal.website} onChange={v => updatePersonal('website', v)} placeholder="janesmith.dev" />
              </div>
            </div>
          </Section>

          {/* Summary */}
          <Section icon={FileText} title="Professional Summary">
            <Field value={data.summary} onChange={v => update({ summary: v })} rows={4} placeholder="Brief professional summary highlighting your key strengths and goals..." />
            <div style={{ fontSize: '11px', color: 'var(--text-3)', textAlign: 'right', marginTop: '-4px' }}>{data.summary.length} chars</div>
          </Section>

          {/* Experience */}
          <Section icon={Briefcase} title="Experience">
            {data.experience.map((exp, i) => (
              <div key={exp.id} style={{ marginBottom: '16px', padding: '12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--surface-2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-2)' }}>Position {i + 1}</span>
                  <button onClick={() => removeExp(exp.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', padding: '2px' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 10px' }}>
                  <Field label="Job Title" value={exp.title} onChange={v => updateExp(exp.id, 'title', v)} placeholder="Software Engineer" />
                  <Field label="Company" value={exp.company} onChange={v => updateExp(exp.id, 'company', v)} placeholder="Acme Corp" />
                  <Field label="Start Date" value={exp.startDate} onChange={v => updateExp(exp.id, 'startDate', v)} placeholder="Jan 2022" />
                  <div>
                    <Field label="End Date" value={exp.endDate} onChange={v => updateExp(exp.id, 'endDate', v)} placeholder="Dec 2023" />
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-2)', marginTop: '-6px', cursor: 'pointer' }}>
                      <input type="checkbox" checked={exp.present} onChange={e => updateExp(exp.id, 'present', e.target.checked)} />
                      Present
                    </label>
                  </div>
                </div>
                <Field label="Description (bullet points)" value={exp.description} onChange={v => updateExp(exp.id, 'description', v)} rows={3} placeholder="• Led a team of 5 engineers&#10;• Increased performance by 40%" />
              </div>
            ))}
            <button onClick={addExp} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: 'var(--radius)', border: '1px dashed var(--border)', background: 'transparent', color: 'var(--brand)', fontSize: '13px', cursor: 'pointer', width: '100%', justifyContent: 'center' }}>
              <Plus size={14} /> Add Experience
            </button>
          </Section>

          {/* Education */}
          <Section icon={GraduationCap} title="Education">
            {data.education.map((edu, i) => (
              <div key={edu.id} style={{ marginBottom: '12px', padding: '12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--surface-2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-2)' }}>Entry {i + 1}</span>
                  <button onClick={() => removeEdu(edu.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 10px' }}>
                  <Field label="Degree" value={edu.degree} onChange={v => updateEdu(edu.id, 'degree', v)} placeholder="B.Sc. Computer Science" />
                  <Field label="School" value={edu.school} onChange={v => updateEdu(edu.id, 'school', v)} placeholder="MIT" />
                  <Field label="Year" value={edu.year} onChange={v => updateEdu(edu.id, 'year', v)} placeholder="2020" />
                  <Field label="GPA (optional)" value={edu.gpa} onChange={v => updateEdu(edu.id, 'gpa', v)} placeholder="3.8" />
                </div>
              </div>
            ))}
            <button onClick={addEdu} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: 'var(--radius)', border: '1px dashed var(--border)', background: 'transparent', color: 'var(--brand)', fontSize: '13px', cursor: 'pointer', width: '100%', justifyContent: 'center' }}>
              <Plus size={14} /> Add Education
            </button>
          </Section>

          {/* Skills */}
          <Section icon={Wrench} title="Skills">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
              {data.skills.map(skill => (
                <span key={skill} onClick={() => removeSkill(skill)} style={{
                  display: 'flex', alignItems: 'center', gap: '4px',
                  padding: '4px 10px', borderRadius: '20px', fontSize: '12px',
                  background: 'var(--brand-dim)', color: 'var(--brand)',
                  border: '1px solid rgba(46,126,239,0.3)', cursor: 'pointer',
                }}>
                  {skill} <X size={10} />
                </span>
              ))}
            </div>
            <input
              type="text"
              value={skillInput}
              onChange={e => setSkillInput(e.target.value)}
              onKeyDown={addSkill}
              placeholder="Type skill + Enter (e.g. React)"
              style={{
                width: '100%', padding: '8px 10px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface)',
                color: 'var(--text)', fontSize: '13px', outline: 'none', boxSizing: 'border-box',
              }}
            />
          </Section>

          {/* Projects */}
          <Section icon={FolderOpen} title="Projects">
            {data.projects.map((proj, i) => (
              <div key={proj.id} style={{ marginBottom: '12px', padding: '12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--surface-2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-2)' }}>Project {i + 1}</span>
                  <button onClick={() => removeProj(proj.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
                <Field label="Project Name" value={proj.name} onChange={v => updateProj(proj.id, 'name', v)} placeholder="My Awesome Project" />
                <Field label="URL" value={proj.url} onChange={v => updateProj(proj.id, 'url', v)} placeholder="github.com/jane/project" />
                <Field label="Description" value={proj.description} onChange={v => updateProj(proj.id, 'description', v)} rows={2} placeholder="Brief description of what it does and your role" />
              </div>
            ))}
            <button onClick={addProj} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: 'var(--radius)', border: '1px dashed var(--border)', background: 'transparent', color: 'var(--brand)', fontSize: '13px', cursor: 'pointer', width: '100%', justifyContent: 'center' }}>
              <Plus size={14} /> Add Project
            </button>
          </Section>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {/* Controls bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
            {/* Template selector */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-3)', fontWeight: 500 }}>Template:</span>
              {TEMPLATES.map(t => (
                <button key={t} onClick={() => update({ template: t })} style={{
                  ...btnStyle(data.template === t),
                  display: 'flex', alignItems: 'center', gap: '5px',
                }}>
                  <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '2px', background: TEMPLATE_COLORS[t] }} />
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {/* Zoom controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button onClick={() => setZoom(z => Math.max(50, z - 25))} style={{ ...btnStyle(false), padding: '5px 8px' }}><ZoomOut size={13} /></button>
              <span style={{ fontSize: '12px', color: 'var(--text-2)', minWidth: '38px', textAlign: 'center' }}>{zoom}%</span>
              <button onClick={() => setZoom(z => Math.min(125, z + 25))} style={{ ...btnStyle(false), padding: '5px 8px' }}><ZoomIn size={13} /></button>
            </div>
          </div>

          {/* Preview window */}
          <div style={{ flex: 1, border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', background: '#e5e7eb', overflow: 'hidden', minHeight: '500px' }}>
            <ResumePreview data={data} zoom={zoom} template={data.template} />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
            <button
              onClick={() => { generatePdf(data); recordUsage() }}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '10px 22px', borderRadius: 'var(--radius)',
                background: 'var(--brand)', color: '#fff',
                border: 'none', fontWeight: 600, fontSize: '14px', cursor: 'pointer',
              }}
            >
              <Download size={15} /> Download PDF
            </button>

            <button
              onClick={() => setAtsScore(calcAts(data))}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '10px 22px', borderRadius: 'var(--radius)',
                background: 'var(--surface-2)', color: 'var(--text)',
                border: '1px solid var(--border)', fontWeight: 600, fontSize: '14px', cursor: 'pointer',
              }}
            >
              <BarChart2 size={15} /> ATS Score
            </button>

            {atsScore !== null && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 16px', borderRadius: 'var(--radius)',
                background: atsScore >= 70 ? 'rgba(5,150,105,0.12)' : atsScore >= 40 ? 'rgba(234,179,8,0.12)' : 'rgba(239,68,68,0.12)',
                border: `1px solid ${atsScore >= 70 ? 'rgba(5,150,105,0.3)' : atsScore >= 40 ? 'rgba(234,179,8,0.3)' : 'rgba(239,68,68,0.3)'}`,
              }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: atsScore >= 70 ? '#059669' : atsScore >= 40 ? '#ca8a04' : '#dc2626',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontWeight: 700, fontSize: '13px',
                }}>{atsScore}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '13px' }}>
                    {atsScore >= 70 ? 'Good ATS Score' : atsScore >= 40 ? 'Needs Improvement' : 'Weak Resume'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-2)' }}>
                    {atsScore < 70 ? 'Add more details to improve visibility.' : 'Your resume is well-structured.'}
                  </div>
                </div>
                <button onClick={() => setAtsScore(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', marginLeft: '4px' }}><X size={14} /></button>
              </div>
            )}
          </div>
        </div>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
