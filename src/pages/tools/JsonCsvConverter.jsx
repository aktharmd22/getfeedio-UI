import React, { useState, useRef } from 'react'
import { Helmet } from 'react-helmet-async'
import { Copy, Check, Download, Upload } from 'lucide-react'
import * as XLSX from 'xlsx'

function jsonToCsv(jsonStr) {
  const arr = JSON.parse(jsonStr)
  if (!Array.isArray(arr) || !arr.length) throw new Error('Expected a JSON array')
  const headers = [...new Set(arr.flatMap(Object.keys))]
  const escape = (v) => {
    const s = v === null || v === undefined ? '' : String(v)
    return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s
  }
  const rows = arr.map(row => headers.map(h => escape(row[h])).join(','))
  return [headers.join(','), ...rows].join('\n')
}

function csvToJson(csvStr) {
  const lines = csvStr.trim().split('\n')
  if (lines.length < 2) throw new Error('CSV must have at least a header row and one data row')
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
  return lines.slice(1).map(line => {
    const vals = []
    let cur = '', inQ = false
    for (const ch of line + ',') {
      if (ch === '"') inQ = !inQ
      else if (ch === ',' && !inQ) { vals.push(cur.trim()); cur = '' }
      else cur += ch
    }
    return Object.fromEntries(headers.map((h, i) => [h, vals[i] ?? '']))
  })
}

export default function JsonCsvConverter() {
  const [mode, setMode] = useState('json2csv') // json2csv | csv2json
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const fileRef = useRef(null)

  const convert = (val) => {
    setError('')
    if (!val.trim()) { setOutput(''); return }
    try {
      const result = mode === 'json2csv' ? jsonToCsv(val) : JSON.stringify(csvToJson(val), null, 2)
      setOutput(result)
    } catch (e) {
      setError(e.message)
      setOutput('')
    }
  }

  const handleInput = (val) => {
    setInput(val)
    convert(val)
  }

  const handleModeSwitch = (m) => {
    setMode(m)
    setInput('')
    setOutput('')
    setError('')
  }

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const download = () => {
    const ext = mode === 'json2csv' ? 'csv' : 'json'
    const blob = new Blob([output], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `converted.${ext}`
    a.click()
  }

  const downloadExcel = () => {
    try {
      let data
      if (mode === 'json2csv') {
        // output is CSV — parse it into rows
        const lines = output.split('\n')
        const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, ''))
        data = lines.slice(1).map(line => {
          const vals = line.split(',').map(v => v.replace(/^"|"$/g, ''))
          return Object.fromEntries(headers.map((h, i) => [h, vals[i] ?? '']))
        })
      } else {
        // output is JSON
        data = JSON.parse(output)
        if (!Array.isArray(data)) data = [data]
      }
      const ws = XLSX.utils.json_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
      XLSX.writeFile(wb, 'converted.xlsx')
    } catch (e) {
      // silently ignore
    }
  }

  const uploadFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => handleInput(ev.target.result)
    reader.readAsText(file)
  }

  // Build preview table for CSV output
  const csvPreview = (() => {
    if (mode !== 'json2csv' || !output) return null
    try {
      const lines = output.split('\n')
      const headers = lines[0].split(',')
      const rows = lines.slice(1, 6).map(l => l.split(','))
      return { headers, rows }
    } catch { return null }
  })()

  return (
    <>
      <Helmet>
        <title>Free JSON to CSV Converter Online — Convert JSON Array to CSV | GetFeedio</title>
        <meta name="description" content="Convert JSON arrays to CSV and CSV files to JSON instantly. Drag and drop files or paste data. Free online JSON CSV converter." />
      </Helmet>
      <div className="page-content">
        <div className="container" style={{ maxWidth: 900 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: 8 }}>JSON ↔ CSV Converter</h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Convert JSON arrays to CSV spreadsheets or CSV files to JSON objects.</p>

          {/* Mode tabs */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: 4, width: 'fit-content' }}>
            {[['json2csv', 'JSON → CSV'], ['csv2json', 'CSV → JSON']].map(([k, label]) => (
              <button key={k} onClick={() => handleModeSwitch(k)} style={{
                padding: '8px 20px', borderRadius: 'calc(var(--radius) - 2px)',
                border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                background: mode === k ? 'var(--surface)' : 'transparent',
                color: mode === k ? 'var(--text)' : 'var(--text-3)',
                boxShadow: mode === k ? '0 1px 4px rgba(0,0,0,0.15)' : 'none',
              }}>{label}</button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Input ({mode === 'json2csv' ? 'JSON Array' : 'CSV'})</span>
                <button onClick={() => fileRef.current?.click()} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '4px 10px', fontSize: 11, color: 'var(--text-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Upload size={11} /> Upload file
                </button>
                <input ref={fileRef} type="file" accept=".json,.csv" onChange={uploadFile} style={{ display: 'none' }} />
              </div>
              <textarea
                value={input}
                onChange={e => handleInput(e.target.value)}
                rows={16}
                placeholder={mode === 'json2csv' ? '[{"name":"Alice","age":30},{"name":"Bob","age":25}]' : 'name,age\nAlice,30\nBob,25'}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'var(--surface)', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius)', padding: '12px',
                  color: 'var(--text)', fontSize: 13, fontFamily: 'monospace',
                  resize: 'vertical', outline: 'none', lineHeight: 1.5,
                }}
              />
              {error && <div style={{ color: 'var(--danger)', fontSize: 13, marginTop: 6 }}>{error}</div>}
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Output ({mode === 'json2csv' ? 'CSV' : 'JSON'})</span>
                {output && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={copy} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '4px 10px', fontSize: 11, color: 'var(--text-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                      {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                    </button>
                    <button onClick={download} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '4px 10px', fontSize: 11, color: 'var(--text-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Download size={11} /> Download
                    </button>
                    <button onClick={downloadExcel} style={{ background: 'none', border: '1px solid #16a34a', borderRadius: 8, padding: '4px 10px', fontSize: 11, color: '#16a34a', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Download size={11} /> Excel
                    </button>
                  </div>
                )}
              </div>
              <div style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '12px',
                minHeight: 320, fontFamily: 'monospace', fontSize: 12,
                color: 'var(--text)', whiteSpace: 'pre-wrap', wordBreak: 'break-all',
                overflowY: 'auto', maxHeight: 400,
              }}>
                {output || <span style={{ color: 'var(--text-3)' }}>Output will appear here</span>}
              </div>
            </div>
          </div>

          {/* Preview table */}
          {csvPreview && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-3)', marginBottom: 10 }}>Preview (first 5 rows)</div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr>
                      {csvPreview.headers.map(h => (
                        <th key={h} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', padding: '8px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-2)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {csvPreview.rows.map((row, i) => (
                      <tr key={i}>
                        {row.map((cell, j) => (
                          <td key={j} style={{ border: '1px solid var(--border)', padding: '7px 12px', color: 'var(--text-2)' }}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
