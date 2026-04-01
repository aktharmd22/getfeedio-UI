import React, { useState, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import {
  Plus, Trash2, Download, Copy, Check, ChevronDown,
} from 'lucide-react'

// ── Static data pools ─────────────────────────────────────────────────────────

const DATA = {
  firstNameGlobal: [
    'James','Mary','John','Patricia','Robert','Jennifer','Michael','Linda',
    'William','Barbara','David','Elizabeth','Richard','Susan','Joseph','Jessica',
    'Thomas','Sarah','Charles','Karen','Christopher','Lisa','Daniel','Nancy',
    'Matthew','Betty',
  ],
  firstNameIndia: [
    'Aarav','Ananya','Arjun','Diya','Ishaan','Kavya','Rohan','Priya',
    'Vivaan','Sneha','Aditya','Pooja','Karan','Nisha','Rahul','Meera',
    'Siddharth','Riya','Vikram','Neha','Amit','Simran','Raj','Anjali',
    'Nikhil','Shruti',
  ],
  lastName: [
    'Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis',
    'Wilson','Anderson','Taylor','Thomas','Moore','Jackson','Martin','Lee',
    'Thompson','White','Harris','Clark','Lewis','Robinson','Walker','Young',
    'Hall','Allen',
  ],
  lastNameIndia: [
    'Sharma','Patel','Singh','Kumar','Verma','Gupta','Joshi','Shah',
    'Mehta','Nair','Pillai','Reddy','Rao','Iyer','Menon','Bose',
    'Chatterjee','Mukherjee','Das','Sen','Malhotra','Khanna','Kapoor','Aggarwal',
    'Srivastava','Mishra',
  ],
  emailDomain: [
    'gmail.com','yahoo.com','outlook.com','hotmail.com','protonmail.com',
    'icloud.com','aol.com','zoho.com','fastmail.com','tutanota.com',
  ],
  cityGlobal: [
    'New York','London','Tokyo','Paris','Sydney','Toronto','Berlin',
    'Singapore','Dubai','Amsterdam','Barcelona','Chicago','Los Angeles',
    'Seoul','São Paulo','Mexico City','Rome','Vienna',
  ],
  cityIndia: [
    'Mumbai','Delhi','Bangalore','Hyderabad','Chennai','Kolkata','Pune',
    'Ahmedabad','Jaipur','Surat','Lucknow','Kanpur','Nagpur','Indore',
    'Bhopal','Visakhapatnam','Patna','Vadodara',
  ],
  country: [
    'United States','United Kingdom','Canada','Australia','Germany',
    'France','Japan','India','Brazil','Mexico','Spain','Italy',
    'Netherlands','South Korea','Singapore',
  ],
  company: [
    'Acme Corp','Globex','Initech','Umbrella Ltd','Waystar Royco',
    'Dunder Mifflin','Pied Piper','Hooli','Prestige Worldwide','Vandelay Industries',
    'Sterling Cooper','Paper Street Soap','Bluth Company','Soylent Corp','Oscorp',
  ],
  lorem: [
    'lorem','ipsum','dolor','sit','amet','consectetur','adipiscing','elit',
    'sed','do','eiusmod','tempor','incididunt','ut','labore','et','dolore',
    'magna','aliqua','enim','ad','minim','veniam','quis','nostrud','exercitation',
    'ullamco','laboris','nisi','aliquip','commodo','consequat','duis','aute',
    'irure','reprehenderit','voluptate','velit','esse','cillum',
  ],
}

const FIELD_TYPES = [
  { value: 'firstName',   label: 'First Name' },
  { value: 'lastName',    label: 'Last Name' },
  { value: 'email',       label: 'Email' },
  { value: 'phone',       label: 'Phone (Global)' },
  { value: 'phoneIndia',  label: 'Phone (India)' },
  { value: 'uuid',        label: 'UUID' },
  { value: 'date',        label: 'Date' },
  { value: 'number',      label: 'Number' },
  { value: 'boolean',     label: 'Boolean' },
  { value: 'city',        label: 'City' },
  { value: 'cityIndia',   label: 'City (India)' },
  { value: 'country',     label: 'Country' },
  { value: 'company',     label: 'Company' },
  { value: 'lorem',       label: 'Lorem Text' },
  { value: 'customList',  label: 'Custom List' },
]

// ── Generator helpers ─────────────────────────────────────────────────────────

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16)
  })
}

function randomDate(from, to) {
  const start = new Date(from || '2000-01-01').getTime()
  const end   = new Date(to   || '2024-12-31').getTime()
  const d = new Date(start + Math.random() * (end - start))
  return d.toISOString().split('T')[0]
}

function generateValue(field, locale) {
  const india = locale === 'india'
  switch (field.type) {
    case 'firstName':
      return pick(india ? DATA.firstNameIndia : DATA.firstNameGlobal)
    case 'lastName':
      return pick(india ? DATA.lastNameIndia : DATA.lastName)
    case 'email': {
      const fn = pick(india ? DATA.firstNameIndia : DATA.firstNameGlobal).toLowerCase()
      const ln = pick(india ? DATA.lastNameIndia  : DATA.lastName).toLowerCase()
      return `${fn}.${ln}${Math.floor(Math.random() * 900 + 100)}@${pick(DATA.emailDomain)}`
    }
    case 'phone': {
      const area = Math.floor(Math.random() * 900 + 100)
      const mid  = Math.floor(Math.random() * 900 + 100)
      const end  = Math.floor(Math.random() * 9000 + 1000)
      return `+1-${area}-${mid}-${end}`
    }
    case 'phoneIndia': {
      const prefixes = ['98','97','96','95','94','93','91','90','89','88','87','86','85','84','70']
      const rest = Math.floor(Math.random() * 90000000 + 10000000)
      return `+91-${pick(prefixes)}${rest}`
    }
    case 'uuid':
      return generateUUID()
    case 'date':
      return randomDate(field.dateFrom, field.dateTo)
    case 'number': {
      const min = parseInt(field.numMin) || 0
      const max = parseInt(field.numMax) || 1000
      return Math.floor(Math.random() * (max - min + 1) + min)
    }
    case 'boolean':
      return Math.random() > 0.5 ? 'true' : 'false'
    case 'city':
      return pick(india ? DATA.cityIndia : DATA.cityGlobal)
    case 'cityIndia':
      return pick(DATA.cityIndia)
    case 'country':
      return pick(DATA.country)
    case 'company':
      return pick(DATA.company)
    case 'lorem': {
      const count = Math.floor(Math.random() * 7 + 5)
      return Array.from({ length: count }, () => pick(DATA.lorem)).join(' ')
    }
    case 'customList': {
      const items = (field.customValues || '').split(',').map(s => s.trim()).filter(Boolean)
      return items.length ? pick(items) : ''
    }
    default:
      return ''
  }
}

function generateRecords(schema, count, locale) {
  return Array.from({ length: count }, () => {
    const row = {}
    schema.forEach(f => {
      if (f.name.trim()) row[f.name.trim()] = generateValue(f, locale)
    })
    return row
  })
}

function toCSV(records) {
  if (!records.length) return ''
  const keys = Object.keys(records[0])
  const header = keys.join(',')
  const rows = records.map(r =>
    keys.map(k => {
      const v = String(r[k])
      return v.includes(',') || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v
    }).join(',')
  )
  return [header, ...rows].join('\n')
}

function toSQL(records, tableName = 'my_table') {
  if (!records.length) return ''
  const keys = Object.keys(records[0])
  const cols = keys.map(k => `\`${k}\``).join(', ')
  const rows = records.map(r =>
    '(' + keys.map(k => {
      const v = r[k]
      return (typeof v === 'string' && v !== 'true' && v !== 'false' && isNaN(v))
        ? `'${String(v).replace(/'/g, "''")}'`
        : String(v)
    }).join(', ') + ')'
  )
  return `INSERT INTO \`${tableName}\` (${cols})\nVALUES\n${rows.join(',\n')};`
}

// ── Small UI atoms ────────────────────────────────────────────────────────────

const inputStyle = {
  width: '100%', padding: '7px 10px', borderRadius: 'var(--radius)',
  border: '1px solid var(--border)', background: 'var(--surface-2)',
  color: 'var(--text)', fontSize: '13px', outline: 'none', boxSizing: 'border-box',
}

const btnBase = {
  display: 'inline-flex', alignItems: 'center', gap: '6px',
  padding: '8px 14px', borderRadius: 'var(--radius)',
  fontSize: '13px', fontWeight: 600, cursor: 'pointer', border: 'none',
  transition: 'opacity 150ms',
}

function Btn({ onClick, children, variant = 'secondary', style: extra }) {
  const styles = {
    primary:   { ...btnBase, background: 'var(--brand)',    color: '#fff' },
    secondary: { ...btnBase, background: 'var(--surface-2)', color: 'var(--text-2)', border: '1px solid var(--border)' },
    ghost:     { ...btnBase, background: 'transparent',     color: 'var(--text-3)', border: '1px solid var(--border)' },
  }
  return <button style={{ ...styles[variant], ...extra }} onClick={onClick}>{children}</button>
}

function useCopy() {
  const [copied, setCopied] = useState(null)
  const copy = useCallback((text, key = 'default') => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key)
      setTimeout(() => setCopied(null), 1800)
    })
  }, [])
  return { copied, copy }
}

function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

// ── Main component ────────────────────────────────────────────────────────────

let _id = 0
const uid = () => ++_id

export default function MockDataGenerator() {
  const [schema, setSchema] = useState([
    { id: uid(), name: 'id',        type: 'uuid',      customValues: '', numMin: '', numMax: '', dateFrom: '', dateTo: '' },
    { id: uid(), name: 'firstName', type: 'firstName', customValues: '', numMin: '', numMax: '', dateFrom: '', dateTo: '' },
    { id: uid(), name: 'lastName',  type: 'lastName',  customValues: '', numMin: '', numMax: '', dateFrom: '', dateTo: '' },
    { id: uid(), name: 'email',     type: 'email',     customValues: '', numMin: '', numMax: '', dateFrom: '', dateTo: '' },
  ])
  const [count,   setCount]   = useState(10)
  const [locale,  setLocale]  = useState('global') // 'global' | 'india'
  const [records, setRecords] = useState([])
  const [generated, setGenerated] = useState(false)
  const { copied, copy } = useCopy()

  function addField() {
    setSchema(s => [...s, { id: uid(), name: '', type: 'firstName', customValues: '', numMin: '', numMax: '', dateFrom: '', dateTo: '' }])
  }

  function removeField(id) {
    setSchema(s => s.filter(f => f.id !== id))
  }

  function updateField(id, key, val) {
    setSchema(s => s.map(f => f.id === id ? { ...f, [key]: val } : f))
  }

  function generate() {
    const validSchema = schema.filter(f => f.name.trim())
    if (!validSchema.length) return
    const data = generateRecords(validSchema, count, locale)
    setRecords(data)
    setGenerated(true)
  }

  const preview = records.slice(0, 5)
  const previewKeys = preview.length ? Object.keys(preview[0]) : []

  return (
    <ToolWrapper slug="mock-data-generator">
      {/* ── Locale toggle ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-2)', fontWeight: 500 }}>Locale:</span>
        {['global', 'india'].map(l => (
          <button key={l} onClick={() => setLocale(l)} style={{
            padding: '6px 16px', borderRadius: 'var(--radius)',
            border: `1px solid ${locale === l ? 'var(--brand)' : 'var(--border)'}`,
            background: locale === l ? 'var(--brand-dim)' : 'transparent',
            color: locale === l ? 'var(--brand)' : 'var(--text-2)',
            fontSize: '13px', fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize',
          }}>{l === 'india' ? 'Indian' : 'Global'}</button>
        ))}
      </div>

      {/* ── Schema builder ── */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>Schema Fields</span>
          <Btn onClick={addField} variant="secondary"><Plus size={14} /> Add Field</Btn>
        </div>

        {/* Header row */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 160px 1fr 36px',
          gap: '8px', padding: '6px 10px',
          background: 'var(--surface-2)', borderRadius: 'var(--radius)',
          marginBottom: '6px',
        }}>
          {['Field Name', 'Type', 'Options', ''].map(h => (
            <span key={h} style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</span>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {schema.map(field => (
            <div key={field.id} style={{
              display: 'grid', gridTemplateColumns: '1fr 160px 1fr 36px',
              gap: '8px', alignItems: 'start',
              background: 'var(--surface-2)', borderRadius: 'var(--radius)',
              padding: '8px 10px', border: '1px solid var(--border)',
            }}>
              {/* Name */}
              <input
                style={inputStyle}
                placeholder="field_name"
                value={field.name}
                onChange={e => updateField(field.id, 'name', e.target.value)}
              />

              {/* Type */}
              <div style={{ position: 'relative' }}>
                <select
                  style={{ ...inputStyle, appearance: 'none', paddingRight: '28px' }}
                  value={field.type}
                  onChange={e => updateField(field.id, 'type', e.target.value)}
                >
                  {FIELD_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
                <ChevronDown size={13} style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
              </div>

              {/* Options */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                {field.type === 'customList' && (
                  <input
                    style={{ ...inputStyle, flexGrow: 1 }}
                    placeholder="e.g. red, blue, green"
                    value={field.customValues}
                    onChange={e => updateField(field.id, 'customValues', e.target.value)}
                  />
                )}
                {field.type === 'number' && (
                  <>
                    <input style={{ ...inputStyle, width: '70px' }} type="number" placeholder="Min" value={field.numMin} onChange={e => updateField(field.id, 'numMin', e.target.value)} />
                    <input style={{ ...inputStyle, width: '70px' }} type="number" placeholder="Max" value={field.numMax} onChange={e => updateField(field.id, 'numMax', e.target.value)} />
                  </>
                )}
                {field.type === 'date' && (
                  <>
                    <input style={{ ...inputStyle, width: '130px' }} type="date" value={field.dateFrom} onChange={e => updateField(field.id, 'dateFrom', e.target.value)} />
                    <input style={{ ...inputStyle, width: '130px' }} type="date" value={field.dateTo}   onChange={e => updateField(field.id, 'dateTo',   e.target.value)} />
                  </>
                )}
                {!['customList', 'number', 'date'].includes(field.type) && (
                  <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>—</span>
                )}
              </div>

              {/* Remove */}
              <button onClick={() => removeField(field.id)} style={{
                width: '32px', height: '32px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'transparent',
                color: 'var(--text-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Count slider ── */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>Record Count</span>
          <span style={{
            fontSize: '15px', fontWeight: 700, color: 'var(--brand)',
            background: 'var(--brand-dim)', padding: '2px 12px', borderRadius: '20px',
          }}>{count}</span>
        </div>
        <input
          type="range" min={1} max={500} value={count}
          onChange={e => setCount(Number(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--brand)', cursor: 'pointer' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-3)', marginTop: '2px' }}>
          <span>1</span><span>500</span>
        </div>
      </div>

      {/* ── Generate button ── */}
      <Btn onClick={generate} variant="primary" style={{ width: '100%', justifyContent: 'center', padding: '11px' }}>
        Generate {count} Records
      </Btn>

      {/* ── Preview + export ── */}
      {generated && records.length > 0 && (
        <div style={{ marginTop: '28px' }}>
          {/* Export buttons */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <Btn onClick={() => copy(JSON.stringify(records, null, 2), 'json')} variant="secondary">
              {copied === 'json' ? <Check size={14} /> : <Copy size={14} />}
              {copied === 'json' ? 'Copied!' : 'Copy JSON'}
            </Btn>
            <Btn onClick={() => downloadFile(JSON.stringify(records, null, 2), 'mock-data.json', 'application/json')} variant="secondary">
              <Download size={14} /> JSON
            </Btn>
            <Btn onClick={() => downloadFile(toCSV(records), 'mock-data.csv', 'text/csv')} variant="secondary">
              <Download size={14} /> CSV
            </Btn>
            <Btn onClick={() => downloadFile(toSQL(records), 'mock-data.sql', 'text/plain')} variant="secondary">
              <Download size={14} /> SQL INSERT
            </Btn>
          </div>

          {/* Preview table */}
          <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)' }}>
              Preview — first {Math.min(5, records.length)} of {records.length} rows
            </span>
          </div>
          <div style={{ overflowX: 'auto', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)' }}>
                  {previewKeys.map(k => (
                    <th key={k} style={{
                      padding: '9px 12px', textAlign: 'left', whiteSpace: 'nowrap',
                      fontWeight: 700, color: 'var(--text-2)', borderBottom: '1px solid var(--border)',
                      fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em',
                    }}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.map((row, i) => (
                  <tr key={i} style={{ borderBottom: i < preview.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    {previewKeys.map(k => (
                      <td key={k} style={{
                        padding: '8px 12px', color: 'var(--text)', whiteSpace: 'nowrap',
                        maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis',
                      }}>{String(row[k])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
