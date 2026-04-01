import React, { useState, useEffect, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Plus, Trash2, Copy, Download, Database, ChevronRight, Key, Link2 } from 'lucide-react'

const COLUMN_TYPES = ['INT', 'BIGINT', 'VARCHAR', 'TEXT', 'BOOLEAN', 'DATE', 'DATETIME', 'TIMESTAMP', 'DECIMAL', 'FLOAT', 'JSON']
const DIALECTS = ['MySQL', 'PostgreSQL', 'SQLite']

function generateId() {
  return Math.random().toString(36).slice(2, 9)
}

function defaultColumn() {
  return {
    id: generateId(),
    name: '',
    type: 'VARCHAR',
    pk: false,
    notNull: false,
    unique: false,
    fk: false,
    fkRef: '',
  }
}

function defaultTable(n) {
  return {
    id: generateId(),
    name: `table_${n}`,
    columns: [
      { id: generateId(), name: 'id', type: 'INT', pk: true, notNull: true, unique: true, fk: false, fkRef: '' },
    ],
  }
}

function generateSQL(tables, dialect) {
  if (!tables.length) return '-- Add a table to get started'

  const lines = []

  tables.forEach((tbl, ti) => {
    if (ti > 0) lines.push('')
    const q = dialect === 'PostgreSQL' ? '"' : '`'
    lines.push(`CREATE TABLE ${q}${tbl.name || 'unnamed'}${q} (`)

    const colDefs = []
    const pks = tbl.columns.filter(c => c.pk)

    tbl.columns.forEach(col => {
      if (!col.name) return
      let typeDef = col.type

      if (dialect === 'PostgreSQL') {
        if (col.type === 'INT' && col.pk) typeDef = 'SERIAL'
        if (col.type === 'BIGINT' && col.pk) typeDef = 'BIGSERIAL'
        if (col.type === 'DATETIME') typeDef = 'TIMESTAMP'
        if (col.type === 'BOOLEAN') typeDef = 'BOOLEAN'
      } else if (dialect === 'SQLite') {
        if (['INT', 'BIGINT'].includes(col.type)) typeDef = 'INTEGER'
        if (['DATETIME', 'TIMESTAMP'].includes(col.type)) typeDef = 'TEXT'
        if (col.type === 'BOOLEAN') typeDef = 'INTEGER'
        if (col.type === 'DECIMAL' || col.type === 'FLOAT') typeDef = 'REAL'
        if (col.type === 'JSON') typeDef = 'TEXT'
      } else {
        // MySQL
        if (col.type === 'VARCHAR') typeDef = 'VARCHAR(255)'
        if (col.type === 'DECIMAL') typeDef = 'DECIMAL(10,2)'
      }

      let def = `  ${q}${col.name}${q} ${typeDef}`
      if (col.notNull || col.pk) def += ' NOT NULL'
      if (col.unique && !col.pk) def += ' UNIQUE'
      if (col.pk && pks.length === 1 && dialect !== 'PostgreSQL') def += ' PRIMARY KEY'
      if (col.pk && pks.length === 1 && dialect === 'MySQL') def += ' AUTO_INCREMENT'
      if (col.fk && col.fkRef) def += ` REFERENCES ${col.fkRef}`

      colDefs.push(def)
    })

    if (pks.length > 1) {
      colDefs.push(`  PRIMARY KEY (${pks.map(p => `${q}${p.name}${q}`).join(', ')})`)
    }

    lines.push(colDefs.join(',\n'))
    lines.push(`);`)
  })

  return lines.join('\n')
}

function highlight(sql) {
  const keywords = /\b(CREATE|TABLE|NOT|NULL|PRIMARY|KEY|AUTO_INCREMENT|SERIAL|BIGSERIAL|REFERENCES|UNIQUE|DEFAULT|IF|EXISTS)\b/g
  const types = /\b(INT|INTEGER|BIGINT|VARCHAR|TEXT|BOOLEAN|DATE|DATETIME|TIMESTAMP|DECIMAL|FLOAT|JSON|REAL|SERIAL|BIGSERIAL)\b/g
  const symbols = /([()`,;])/g
  const comments = /(--[^\n]*)/g

  return sql
    .replace(comments, '<span style="color:#6a9955">$1</span>')
    .replace(keywords, '<span style="color:#569cd6">$1</span>')
    .replace(types, '<span style="color:#4ec9b0">$1</span>')
    .replace(symbols, '<span style="color:#d4d4d4">$1</span>')
}

export default function SchemaDesigner() {
  const [tables, setTables] = useState(() => {
    try {
      const saved = localStorage.getItem('gf_schema_designer')
      return saved ? JSON.parse(saved) : [defaultTable(1)]
    } catch { return [defaultTable(1)] }
  })
  const [selectedId, setSelectedId] = useState(() => {
    try {
      const saved = localStorage.getItem('gf_schema_designer')
      const t = saved ? JSON.parse(saved) : [defaultTable(1)]
      return t[0]?.id || null
    } catch { return null }
  })
  const [dialect, setDialect] = useState('MySQL')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    localStorage.setItem('gf_schema_designer', JSON.stringify(tables))
  }, [tables])

  const selectedTable = tables.find(t => t.id === selectedId) || null

  const addTable = () => {
    const t = defaultTable(tables.length + 1)
    setTables(prev => [...prev, t])
    setSelectedId(t.id)
  }

  const removeTable = (id) => {
    setTables(prev => {
      const next = prev.filter(t => t.id !== id)
      if (selectedId === id) setSelectedId(next[0]?.id || null)
      return next
    })
  }

  const updateTableName = (id, name) => {
    setTables(prev => prev.map(t => t.id === id ? { ...t, name } : t))
  }

  const updateColumn = (tableId, colId, field, value) => {
    setTables(prev => prev.map(t => {
      if (t.id !== tableId) return t
      return {
        ...t,
        columns: t.columns.map(c => c.id === colId ? { ...c, [field]: value } : c)
      }
    }))
  }

  const addColumn = (tableId) => {
    setTables(prev => prev.map(t => {
      if (t.id !== tableId) return t
      return { ...t, columns: [...t.columns, defaultColumn()] }
    }))
  }

  const removeColumn = (tableId, colId) => {
    setTables(prev => prev.map(t => {
      if (t.id !== tableId) return t
      return { ...t, columns: t.columns.filter(c => c.id !== colId) }
    }))
  }

  const sql = generateSQL(tables, dialect)

  const copySQL = () => {
    navigator.clipboard.writeText(sql).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const downloadSQL = () => {
    const blob = new Blob([sql], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'schema.sql'
    a.click()
    URL.revokeObjectURL(url)
  }

  const checkboxStyle = (active) => ({
    width: '16px', height: '16px', minWidth: '16px',
    border: `2px solid ${active ? 'var(--brand)' : 'var(--border)'}`,
    borderRadius: '3px',
    background: active ? 'var(--brand)' : 'transparent',
    cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 150ms ease',
  })

  return (
    <ToolWrapper slug="schema-designer">
      {/* Dialect selector */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {DIALECTS.map(d => (
          <button key={d} onClick={() => setDialect(d)} style={{
            padding: '6px 16px', borderRadius: 'var(--radius)',
            border: `1px solid ${dialect === d ? 'var(--brand)' : 'var(--border)'}`,
            background: dialect === d ? 'var(--brand-dim)' : 'transparent',
            color: dialect === d ? 'var(--brand)' : 'var(--text-2)',
            fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            transition: 'all 150ms ease',
          }}>
            {d}
          </button>
        ))}
      </div>

      {/* Three-panel layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 1fr', gap: '16px', minHeight: '520px' }}>

        {/* LEFT: Table list */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '12px',
          display: 'flex', flexDirection: 'column', gap: '4px',
        }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px', padding: '0 4px' }}>
            Tables
          </div>
          {tables.map(t => (
            <div key={t.id} onClick={() => setSelectedId(t.id)} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '8px 10px', borderRadius: 'var(--radius)',
              background: selectedId === t.id ? 'var(--brand-dim)' : 'transparent',
              border: `1px solid ${selectedId === t.id ? 'rgba(46,126,239,0.3)' : 'transparent'}`,
              cursor: 'pointer', transition: 'all 150ms ease', gap: '4px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                <Database size={13} color={selectedId === t.id ? 'var(--brand)' : 'var(--text-3)'} style={{ flexShrink: 0 }} />
                <span style={{
                  fontSize: '13px', fontWeight: 500,
                  color: selectedId === t.id ? 'var(--brand)' : 'var(--text)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {t.name || 'unnamed'}
                </span>
              </div>
              <button
                onClick={e => { e.stopPropagation(); removeTable(t.id) }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: 'var(--text-3)', flexShrink: 0, display: 'flex' }}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
          <button onClick={addTable} style={{
            marginTop: '8px', padding: '8px', borderRadius: 'var(--radius)',
            border: '1px dashed var(--border)', background: 'transparent',
            color: 'var(--text-3)', fontSize: '12px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
            transition: 'all 150ms ease',
          }}>
            <Plus size={13} /> Add table
          </button>
        </div>

        {/* MIDDLE: Column editor */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '16px',
          display: 'flex', flexDirection: 'column', gap: '12px', overflow: 'auto',
        }}>
          {!selectedTable ? (
            <div style={{ color: 'var(--text-3)', fontSize: '14px', textAlign: 'center', marginTop: '60px' }}>
              Select or create a table
            </div>
          ) : (
            <>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '6px' }}>
                  Table name
                </label>
                <input
                  value={selectedTable.name}
                  onChange={e => updateTableName(selectedTable.id, e.target.value)}
                  style={{
                    width: '100%', padding: '8px 12px',
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', color: 'var(--text)',
                    fontSize: '14px', fontWeight: 600, outline: 'none',
                    boxSizing: 'border-box', fontFamily: 'var(--font-mono)',
                  }}
                />
              </div>

              {/* Column header */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 28px 28px 28px 28px 24px', gap: '4px', alignItems: 'center' }}>
                {['Column', 'Type', 'PK', 'NN', 'UQ', 'FK', ''].map((h, i) => (
                  <span key={i} style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: i > 1 ? 'center' : 'left' }}>
                    {h}
                  </span>
                ))}
              </div>

              {/* Columns */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {selectedTable.columns.map(col => (
                  <div key={col.id} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 28px 28px 28px 28px 24px', gap: '4px', alignItems: 'center' }}>
                      <input
                        value={col.name}
                        placeholder="column_name"
                        onChange={e => updateColumn(selectedTable.id, col.id, 'name', e.target.value)}
                        style={{
                          padding: '6px 8px', background: 'var(--surface-2)',
                          border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                          color: 'var(--text)', fontSize: '12px', outline: 'none',
                          fontFamily: 'var(--font-mono)', width: '100%', boxSizing: 'border-box',
                        }}
                      />
                      <select
                        value={col.type}
                        onChange={e => updateColumn(selectedTable.id, col.id, 'type', e.target.value)}
                        style={{
                          padding: '6px 4px', background: 'var(--surface-2)',
                          border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                          color: 'var(--text)', fontSize: '11px', outline: 'none', cursor: 'pointer',
                          width: '100%',
                        }}
                      >
                        {COLUMN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>

                      {/* PK */}
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <div style={checkboxStyle(col.pk)} onClick={() => updateColumn(selectedTable.id, col.id, 'pk', !col.pk)}>
                          {col.pk && <span style={{ color: '#fff', fontSize: '10px', fontWeight: 700 }}>✓</span>}
                        </div>
                      </div>
                      {/* NOT NULL */}
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <div style={checkboxStyle(col.notNull)} onClick={() => updateColumn(selectedTable.id, col.id, 'notNull', !col.notNull)}>
                          {col.notNull && <span style={{ color: '#fff', fontSize: '10px', fontWeight: 700 }}>✓</span>}
                        </div>
                      </div>
                      {/* UNIQUE */}
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <div style={checkboxStyle(col.unique)} onClick={() => updateColumn(selectedTable.id, col.id, 'unique', !col.unique)}>
                          {col.unique && <span style={{ color: '#fff', fontSize: '10px', fontWeight: 700 }}>✓</span>}
                        </div>
                      </div>
                      {/* FK */}
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <div style={checkboxStyle(col.fk)} onClick={() => updateColumn(selectedTable.id, col.id, 'fk', !col.fk)}>
                          {col.fk && <span style={{ color: '#fff', fontSize: '10px', fontWeight: 700 }}>✓</span>}
                        </div>
                      </div>
                      <button onClick={() => removeColumn(selectedTable.id, col.id)} style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'var(--text-3)', padding: '2px', display: 'flex', justifyContent: 'center',
                      }}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                    {/* FK reference input */}
                    {col.fk && (
                      <div style={{ paddingLeft: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Link2 size={11} color="var(--brand)" />
                        <input
                          value={col.fkRef}
                          placeholder="other_table(column)"
                          onChange={e => updateColumn(selectedTable.id, col.id, 'fkRef', e.target.value)}
                          style={{
                            flex: 1, padding: '5px 8px', background: 'var(--brand-dim)',
                            border: '1px solid rgba(46,126,239,0.3)', borderRadius: 'var(--radius)',
                            color: 'var(--brand)', fontSize: '11px', outline: 'none',
                            fontFamily: 'var(--font-mono)',
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <button onClick={() => addColumn(selectedTable.id)} style={{
                padding: '8px', borderRadius: 'var(--radius)',
                border: '1px dashed var(--border)', background: 'transparent',
                color: 'var(--text-3)', fontSize: '12px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
              }}>
                <Plus size={13} /> Add column
              </button>
            </>
          )}
        </div>

        {/* RIGHT: SQL output */}
        <div style={{
          background: '#1e1e2e', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '16px',
          display: 'flex', flexDirection: 'column', gap: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#6a9955', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Generated SQL
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={copySQL} style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '5px 10px', borderRadius: 'var(--radius)',
                border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)',
                color: copied ? '#4ec9b0' : '#d4d4d4', fontSize: '11px', cursor: 'pointer',
                transition: 'all 150ms ease',
              }}>
                <Copy size={11} /> {copied ? 'Copied!' : 'Copy'}
              </button>
              <button onClick={downloadSQL} style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '5px 10px', borderRadius: 'var(--radius)',
                border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)',
                color: '#d4d4d4', fontSize: '11px', cursor: 'pointer',
              }}>
                <Download size={11} /> .sql
              </button>
            </div>
          </div>
          <pre
            style={{
              flex: 1, margin: 0, padding: '12px',
              background: '#12121e', borderRadius: 'var(--radius)',
              fontFamily: '"Fira Code", "Cascadia Code", monospace',
              fontSize: '12px', lineHeight: '1.7',
              color: '#d4d4d4', overflow: 'auto',
              whiteSpace: 'pre', border: '1px solid rgba(255,255,255,0.05)',
              minHeight: '380px',
            }}
            dangerouslySetInnerHTML={{ __html: highlight(sql) }}
          />
        </div>
      </div>
    </ToolWrapper>
  )
}
