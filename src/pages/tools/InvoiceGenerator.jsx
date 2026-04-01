import React, { useState, useEffect, useCallback, useRef } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { jsPDF } from 'jspdf'
import {
  Plus, Trash2, Copy, Check, Download, Save, ChevronDown, FileText,
} from 'lucide-react'

// ── Helpers ───────────────────────────────────────────────────────────────────

function today() { return new Date().toISOString().split('T')[0] }
function dueDate() {
  const d = new Date(); d.setDate(d.getDate() + 30)
  return d.toISOString().split('T')[0]
}

function getCounter() {
  const n = parseInt(localStorage.getItem('gf_invoice_counter') || '0') + 1
  localStorage.setItem('gf_invoice_counter', String(n))
  return String(n).padStart(4, '0')
}

function loadSavedClients() {
  try { return JSON.parse(localStorage.getItem('gf_invoice_clients') || '[]') }
  catch { return [] }
}

function saveClientToStorage(clients) {
  localStorage.setItem('gf_invoice_clients', JSON.stringify(clients))
}

let _lid = 0
const lid = () => ++_lid

function emptyLine() {
  return { id: lid(), description: '', qty: 1, rate: '' }
}

function calcLine(line) {
  const qty  = parseFloat(line.qty)  || 0
  const rate = parseFloat(line.rate) || 0
  return qty * rate
}

function fmt(n) {
  return Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// ── Styles ────────────────────────────────────────────────────────────────────

const inputStyle = {
  width: '100%', padding: '8px 12px', borderRadius: 'var(--radius)',
  border: '1px solid var(--border)', background: 'var(--surface-2)',
  color: 'var(--text)', fontSize: '13px', outline: 'none', boxSizing: 'border-box',
  transition: 'border-color 150ms',
}

const labelStyle = {
  fontSize: '12px', fontWeight: 600, color: 'var(--text-3)',
  textTransform: 'uppercase', letterSpacing: '0.05em',
  display: 'block', marginBottom: '5px',
}

const sectionTitle = {
  fontSize: '13px', fontWeight: 700, color: 'var(--text)',
  marginBottom: '12px', paddingBottom: '8px',
  borderBottom: '1px solid var(--border)',
}

function Field({ label, children }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  )
}

function Btn({ onClick, children, variant = 'secondary', disabled, style: extra, type = 'button' }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    padding: '8px 14px', borderRadius: 'var(--radius)',
    fontSize: '13px', fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
    border: 'none', transition: 'opacity 150ms', opacity: disabled ? 0.5 : 1,
  }
  const variants = {
    primary:   { ...base, background: 'var(--brand)',     color: '#fff' },
    secondary: { ...base, background: 'var(--surface-2)', color: 'var(--text-2)', border: '1px solid var(--border)' },
    ghost:     { ...base, background: 'transparent',      color: 'var(--text-3)', border: '1px solid var(--border)' },
    danger:    { ...base, background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)' },
  }
  return <button type={type} style={{ ...variants[variant], ...extra }} onClick={onClick} disabled={disabled}>{children}</button>
}

// ── PDF Generator ─────────────────────────────────────────────────────────────

function generatePDF(data) {
  const { invoiceNo, date, dueDate, from, to, lines, taxRate, discount, notes } = data
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const margin = 40
  let y = 40

  const subtotal = lines.reduce((s, l) => s + calcLine(l), 0)
  const taxAmt   = subtotal * (parseFloat(taxRate) || 0) / 100
  const discAmt  = parseFloat(discount) || 0
  const total    = subtotal + taxAmt - discAmt

  // Title band
  doc.setFillColor(37, 99, 235)
  doc.rect(0, 0, W, 80, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(24)
  doc.text('INVOICE', margin, 48)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text(`#${invoiceNo}`, margin, 64)
  doc.text(`Date: ${date}`, W - margin, 48, { align: 'right' })
  doc.text(`Due: ${dueDate}`, W - margin, 64, { align: 'right' })

  y = 104
  doc.setTextColor(0, 0, 0)

  // From / To blocks
  const colW = (W - margin * 2 - 20) / 2
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 120)
  doc.text('FROM', margin, y)
  doc.text('TO', margin + colW + 20, y)
  y += 16
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(30, 30, 30)
  doc.setFontSize(11)

  const fromLines = [from.name, from.email, ...from.address.split('\n')].filter(Boolean)
  const toLines   = [to.name,   to.email,   ...to.address.split('\n')].filter(Boolean)
  const maxLines  = Math.max(fromLines.length, toLines.length)
  for (let i = 0; i < maxLines; i++) {
    if (fromLines[i]) doc.text(fromLines[i], margin, y)
    if (toLines[i])   doc.text(toLines[i], margin + colW + 20, y)
    y += 15
  }

  y += 20

  // Items table header
  const colDesc = margin
  const colQty  = W - margin - 180
  const colRate = W - margin - 100
  const colAmt  = W - margin - 10

  doc.setFillColor(245, 247, 250)
  doc.rect(margin, y - 12, W - margin * 2, 24, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(80, 80, 100)
  doc.text('DESCRIPTION', colDesc, y)
  doc.text('QTY',  colQty,  y, { align: 'right' })
  doc.text('RATE', colRate, y, { align: 'right' })
  doc.text('AMOUNT', colAmt, y, { align: 'right' })
  y += 14

  doc.setDrawColor(220, 220, 230)
  doc.line(margin, y, W - margin, y)
  y += 10

  // Items
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.setTextColor(30, 30, 30)
  lines.forEach(line => {
    const amt = calcLine(line)
    doc.text(line.description || '—', colDesc, y)
    doc.text(String(line.qty),         colQty,  y, { align: 'right' })
    doc.text(fmt(line.rate || 0),      colRate, y, { align: 'right' })
    doc.text(fmt(amt),                 colAmt,  y, { align: 'right' })
    y += 5
    doc.setDrawColor(235, 235, 240)
    doc.line(margin, y, W - margin, y)
    y += 10
  })

  y += 10

  // Totals
  const totX = W - margin - 200
  const addRow = (label, value, bold) => {
    if (bold) { doc.setFont('helvetica', 'bold'); doc.setFontSize(13) }
    else       { doc.setFont('helvetica', 'normal'); doc.setFontSize(11) }
    doc.setTextColor(80, 80, 100)
    doc.text(label, totX, y)
    doc.setTextColor(30, 30, 30)
    doc.text(value, colAmt, y, { align: 'right' })
    y += bold ? 20 : 16
  }
  addRow('Subtotal', fmt(subtotal))
  if (taxAmt)  addRow(`Tax (${taxRate}%)`, fmt(taxAmt))
  if (discAmt) addRow('Discount', `- ${fmt(discAmt)}`)
  doc.setDrawColor(37, 99, 235)
  doc.line(totX, y, W - margin, y)
  y += 10
  addRow('TOTAL', fmt(total), true)

  // Notes
  if (notes) {
    y += 20
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(100, 100, 120)
    doc.text('NOTES', margin, y)
    y += 14
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(80, 80, 80)
    const splitNotes = doc.splitTextToSize(notes, W - margin * 2)
    doc.text(splitNotes, margin, y)
  }

  // Footer
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(160, 160, 180)
  doc.text('Generated with GetFeedio Invoice Generator', W / 2, doc.internal.pageSize.getHeight() - 24, { align: 'center' })

  doc.save(`invoice-${invoiceNo}.pdf`)
}

// ── Invoice Preview ───────────────────────────────────────────────────────────

function InvoicePreview({ data }) {
  const { invoiceNo, date, dueDate, from, to, lines, taxRate, discount, notes } = data
  const subtotal = lines.reduce((s, l) => s + calcLine(l), 0)
  const taxAmt   = subtotal * (parseFloat(taxRate) || 0) / 100
  const discAmt  = parseFloat(discount) || 0
  const total    = subtotal + taxAmt - discAmt

  const px = { fontFamily: 'Georgia, serif', color: '#111', background: '#fff', padding: '36px 40px', borderRadius: '8px', fontSize: '13px', lineHeight: 1.5 }
  const th = { padding: '8px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '2px solid #e5e7eb' }
  const td = { padding: '8px 12px', borderBottom: '1px solid #f3f4f6', fontSize: '13px', color: '#222' }

  return (
    <div style={px}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
        <div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#1d4ed8', letterSpacing: '-0.5px' }}>INVOICE</div>
          <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '2px' }}>#{invoiceNo}</div>
        </div>
        <div style={{ textAlign: 'right', fontSize: '13px', color: '#374151' }}>
          <div><span style={{ color: '#9ca3af' }}>Date: </span>{date || '—'}</div>
          <div><span style={{ color: '#9ca3af' }}>Due: </span>{dueDate || '—'}</div>
        </div>
      </div>

      {/* From / To */}
      <div style={{ display: 'flex', gap: '40px', marginBottom: '28px' }}>
        {[{ title: 'From', info: from }, { title: 'To', info: to }].map(({ title, info }) => (
          <div key={title} style={{ flex: 1 }}>
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>{title}</div>
            <div style={{ fontWeight: 600, fontSize: '14px', color: '#111' }}>{info.name || <span style={{ color: '#d1d5db' }}>—</span>}</div>
            {info.email   && <div style={{ color: '#6b7280', fontSize: '12px' }}>{info.email}</div>}
            {info.address && <div style={{ color: '#6b7280', fontSize: '12px', whiteSpace: 'pre-line' }}>{info.address}</div>}
          </div>
        ))}
      </div>

      {/* Line items */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
        <thead>
          <tr style={{ background: '#f9fafb' }}>
            <th style={{ ...th, width: '50%' }}>Description</th>
            <th style={{ ...th, textAlign: 'right' }}>Qty</th>
            <th style={{ ...th, textAlign: 'right' }}>Rate</th>
            <th style={{ ...th, textAlign: 'right' }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {lines.map(line => (
            <tr key={line.id}>
              <td style={td}>{line.description || <span style={{ color: '#d1d5db' }}>Item description</span>}</td>
              <td style={{ ...td, textAlign: 'right' }}>{line.qty}</td>
              <td style={{ ...td, textAlign: 'right' }}>{line.rate !== '' ? fmt(line.rate) : '—'}</td>
              <td style={{ ...td, textAlign: 'right', fontWeight: 600 }}>{line.rate !== '' ? fmt(calcLine(line)) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
        <div style={{ minWidth: '220px' }}>
          {[
            { label: 'Subtotal', value: fmt(subtotal), show: true },
            { label: `Tax (${taxRate || 0}%)`, value: fmt(taxAmt), show: !!parseFloat(taxRate) },
            { label: 'Discount', value: `- ${fmt(discAmt)}`, show: !!discAmt },
          ].filter(r => r.show).map(r => (
            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: '13px', color: '#555', borderBottom: '1px solid #f3f4f6' }}>
              <span>{r.label}</span><span>{r.value}</span>
            </div>
          ))}
          <div style={{
            display: 'flex', justifyContent: 'space-between', padding: '10px 0 0',
            fontSize: '17px', fontWeight: 700, color: '#1d4ed8', borderTop: '2px solid #1d4ed8', marginTop: '4px',
          }}>
            <span>Total</span><span>{fmt(total)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {notes && (
        <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
          <div style={{ fontSize: '10px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>Notes</div>
          <div style={{ fontSize: '12px', color: '#6b7280', whiteSpace: 'pre-line' }}>{notes}</div>
        </div>
      )}

      <div style={{ marginTop: '32px', fontSize: '11px', color: '#d1d5db', textAlign: 'center' }}>
        Generated with GetFeedio Invoice Generator
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function InvoiceGenerator() {
  const [invoiceNo, setInvoiceNo] = useState(() => getCounter())
  const [date,      setDate]      = useState(today)
  const [due,       setDue]       = useState(dueDate)
  const [from, setFrom] = useState({ name: '', email: '', address: '' })
  const [to,   setTo]   = useState({ name: '', email: '', address: '' })
  const [lines,     setLines]     = useState([emptyLine()])
  const [taxRate,   setTaxRate]   = useState('')
  const [discount,  setDiscount]  = useState('')
  const [notes,     setNotes]     = useState('')
  const [savedClients, setSavedClients] = useState(loadSavedClients)
  const [copied,    setCopied]    = useState(false)

  // Save client
  function saveClient() {
    if (!to.name.trim()) return
    const existing = savedClients.find(c => c.name === to.name)
    let next
    if (existing) {
      next = savedClients.map(c => c.name === to.name ? { ...to } : c)
    } else {
      next = [...savedClients, { ...to }]
    }
    setSavedClients(next)
    saveClientToStorage(next)
  }

  function loadClient(name) {
    const client = savedClients.find(c => c.name === name)
    if (client) setTo({ ...client })
  }

  function deleteClient(name) {
    const next = savedClients.filter(c => c.name !== name)
    setSavedClients(next)
    saveClientToStorage(next)
  }

  // Line items
  function addLine() { setLines(l => [...l, emptyLine()]) }
  function removeLine(id) { setLines(l => l.filter(x => x.id !== id)) }
  function updateLine(id, key, val) { setLines(l => l.map(x => x.id === id ? { ...x, [key]: val } : x)) }

  const invoiceData = { invoiceNo, date, dueDate: due, from, to, lines, taxRate, discount, notes }

  function handleDownloadPDF() { generatePDF(invoiceData) }

  function copyShareLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  // Sub-totals display
  const subtotal = lines.reduce((s, l) => s + calcLine(l), 0)
  const taxAmt   = subtotal * (parseFloat(taxRate) || 0) / 100
  const discAmt  = parseFloat(discount) || 0
  const total    = subtotal + taxAmt - discAmt

  return (
    <ToolWrapper slug="invoice-generator">
      {/* Action bar */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <Btn onClick={handleDownloadPDF} variant="primary"><Download size={14} /> Download PDF</Btn>
        <Btn onClick={copyShareLink} variant="secondary">
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy share link'}
        </Btn>
      </div>

      {/* Two-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px,1fr) minmax(320px,1fr)', gap: '24px', alignItems: 'start' }}>

        {/* ── LEFT: Form ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Invoice meta */}
          <div>
            <div style={sectionTitle}>Invoice Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
              <Field label="Invoice #">
                <input style={inputStyle} value={invoiceNo} onChange={e => setInvoiceNo(e.target.value)} />
              </Field>
              <Field label="Date">
                <input type="date" style={inputStyle} value={date} onChange={e => setDate(e.target.value)} />
              </Field>
              <Field label="Due Date">
                <input type="date" style={inputStyle} value={due} onChange={e => setDue(e.target.value)} />
              </Field>
            </div>
          </div>

          {/* From */}
          <div>
            <div style={sectionTitle}>From (You)</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Field label="Name / Company">
                <input style={inputStyle} placeholder="Your name or company" value={from.name} onChange={e => setFrom(f => ({ ...f, name: e.target.value }))} />
              </Field>
              <Field label="Email">
                <input type="email" style={inputStyle} placeholder="you@example.com" value={from.email} onChange={e => setFrom(f => ({ ...f, email: e.target.value }))} />
              </Field>
              <Field label="Address">
                <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: '64px' }} placeholder="Your address" value={from.address} onChange={e => setFrom(f => ({ ...f, address: e.target.value }))} />
              </Field>
            </div>
          </div>

          {/* To */}
          <div>
            <div style={{ ...sectionTitle, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>To (Client)</span>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                {savedClients.length > 0 && (
                  <div style={{ position: 'relative' }}>
                    <select
                      onChange={e => { if (e.target.value) loadClient(e.target.value) }}
                      defaultValue=""
                      style={{ ...inputStyle, paddingRight: '26px', fontSize: '12px', padding: '4px 26px 4px 8px', width: 'auto', appearance: 'none' }}
                    >
                      <option value="">Load client…</option>
                      {savedClients.map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                    <ChevronDown size={12} style={{ position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-3)' }} />
                  </div>
                )}
                <Btn onClick={saveClient} variant="ghost" style={{ padding: '4px 10px', fontSize: '12px' }}>
                  <Save size={12} /> Save
                </Btn>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Field label="Client Name">
                <input style={inputStyle} placeholder="Client name or company" value={to.name} onChange={e => setTo(t => ({ ...t, name: e.target.value }))} />
              </Field>
              <Field label="Client Email">
                <input type="email" style={inputStyle} placeholder="client@example.com" value={to.email} onChange={e => setTo(t => ({ ...t, email: e.target.value }))} />
              </Field>
              <Field label="Client Address">
                <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: '64px' }} placeholder="Client address" value={to.address} onChange={e => setTo(t => ({ ...t, address: e.target.value }))} />
              </Field>
              {savedClients.length > 0 && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {savedClients.map(c => (
                    <div key={c.name} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 8px', borderRadius: '12px', background: 'var(--surface-2)', border: '1px solid var(--border)', fontSize: '12px', color: 'var(--text-2)' }}>
                      <button onClick={() => loadClient(c.name)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-2)', fontSize: '12px', padding: 0 }}>{c.name}</button>
                      <button onClick={() => deleteClient(c.name)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: '14px', padding: 0, lineHeight: 1 }}>×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Line items */}
          <div>
            <div style={sectionTitle}>Line Items</div>
            {/* Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px 90px 80px 32px', gap: '6px', marginBottom: '6px' }}>
              {['Description', 'Qty', 'Rate', 'Amount', ''].map(h => (
                <span key={h} style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
              {lines.map(line => (
                <div key={line.id} style={{ display: 'grid', gridTemplateColumns: '1fr 60px 90px 80px 32px', gap: '6px', alignItems: 'center' }}>
                  <input style={inputStyle} placeholder="Item description" value={line.description} onChange={e => updateLine(line.id, 'description', e.target.value)} />
                  <input style={{ ...inputStyle, textAlign: 'right' }} type="number" min="1" step="1" value={line.qty} onChange={e => updateLine(line.id, 'qty', e.target.value)} />
                  <input style={{ ...inputStyle, textAlign: 'right' }} type="number" min="0" step="0.01" placeholder="0.00" value={line.rate} onChange={e => updateLine(line.id, 'rate', e.target.value)} />
                  <div style={{ ...inputStyle, textAlign: 'right', color: 'var(--text-2)', fontWeight: 600, background: 'var(--surface)', cursor: 'default' }}>
                    {line.rate !== '' ? fmt(calcLine(line)) : '—'}
                  </div>
                  <button onClick={() => removeLine(line.id)} disabled={lines.length === 1} style={{
                    width: '32px', height: '32px', borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)', background: 'transparent',
                    color: 'var(--text-3)', cursor: lines.length === 1 ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: lines.length === 1 ? 0.4 : 1,
                  }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
            <Btn onClick={addLine} variant="ghost" style={{ fontSize: '12px', padding: '6px 12px' }}>
              <Plus size={13} /> Add line item
            </Btn>
          </div>

          {/* Totals section */}
          <div>
            <div style={sectionTitle}>Tax &amp; Discount</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <Field label="Tax Rate (%)">
                <input style={inputStyle} type="number" min="0" max="100" step="0.01" placeholder="0" value={taxRate} onChange={e => setTaxRate(e.target.value)} />
              </Field>
              <Field label="Discount Amount">
                <input style={inputStyle} type="number" min="0" step="0.01" placeholder="0.00" value={discount} onChange={e => setDiscount(e.target.value)} />
              </Field>
            </div>
          </div>

          {/* Summary */}
          <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: '14px 16px' }}>
            {[
              { label: 'Subtotal', value: fmt(subtotal) },
              ...(parseFloat(taxRate) ? [{ label: `Tax (${taxRate}%)`, value: fmt(taxAmt) }] : []),
              ...(discAmt ? [{ label: 'Discount', value: `- ${fmt(discAmt)}` }] : []),
            ].map(r => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '13px', color: 'var(--text-2)', borderBottom: '1px solid var(--border)' }}>
                <span>{r.label}</span><span>{r.value}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 0', fontSize: '17px', fontWeight: 700, color: 'var(--brand)' }}>
              <span>Total</span><span>{fmt(total)}</span>
            </div>
          </div>

          {/* Notes */}
          <div>
            <div style={sectionTitle}>Notes</div>
            <textarea
              style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }}
              placeholder="Payment terms, bank details, thank you note…"
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>
        </div>

        {/* ── RIGHT: Live Preview ── */}
        <div style={{ position: 'sticky', top: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <FileText size={15} style={{ color: 'var(--brand)' }} />
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)' }}>Live Preview</span>
            <span style={{ fontSize: '11px', color: 'var(--text-3)', marginLeft: 'auto' }}>Updates as you type</span>
          </div>
          <div style={{
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            overflow: 'hidden',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
          }}>
            <InvoicePreview data={invoiceData} />
          </div>
        </div>
      </div>
    </ToolWrapper>
  )
}
