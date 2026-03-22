import React, { useRef, useState } from 'react'
import { Upload, AlertCircle } from 'lucide-react'

export default function FileDropzone({
  accept = 'image/*',
  onFile,
  label = 'Drop image here or click to upload',
}) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [err, setErr] = useState('')

  const handleFile = (file) => {
    setErr('')
    if (!file) return

    // Validate MIME type against accept string
    if (accept !== '*') {
      const accepted = accept.split(',').map((s) => s.trim())
      const ok = accepted.some((a) => {
        if (a.endsWith('/*')) return file.type.startsWith(a.replace('/*', '/'))
        return file.type === a || file.name.toLowerCase().endsWith(a.replace('image/', '.'))
      })
      if (!ok) {
        setErr(`Unsupported file type: ${file.type || file.name}. Accepted: ${accept}`)
        return
      }
    }

    if (file.size > 20 * 1024 * 1024) {
      setErr('File is too large (max 20 MB)')
      return
    }

    onFile(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    try {
      const file = e.dataTransfer?.files?.[0]
      if (file) {
        handleFile(file)
      } else {
        setErr('Could not read dropped file. Try using the file picker instead.')
      }
    } catch {
      setErr('Drop failed. Please use the file picker button instead.')
    }
  }

  const handleChange = (e) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    // Reset input so the same file can be selected again
    e.target.value = ''
  }

  return (
    <div>
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onDragEnter={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onClick={() => inputRef.current?.click()}
        style={{
          border: `1.5px dashed ${dragging ? 'var(--brand)' : err ? 'var(--danger)' : 'var(--border-2)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '48px 24px',
          textAlign: 'center',
          cursor: 'pointer',
          background: dragging ? 'var(--brand-dim)' : err ? 'var(--danger-bg)' : 'var(--surface-2)',
          transition: 'border-color 150ms ease, background 150ms ease',
        }}
        onMouseEnter={(e) => {
          if (!dragging && !err) {
            e.currentTarget.style.borderColor = 'var(--brand)'
            e.currentTarget.style.background = 'var(--brand-dim)'
          }
        }}
        onMouseLeave={(e) => {
          if (!dragging && !err) {
            e.currentTarget.style.borderColor = 'var(--border-2)'
            e.currentTarget.style.background = 'var(--surface-2)'
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          style={{ display: 'none' }}
          onChange={handleChange}
        />
        <Upload
          size={28}
          style={{
            color: dragging ? 'var(--brand)' : 'var(--text-3)',
            display: 'block',
            margin: '0 auto 12px',
          }}
        />
        <p style={{ color: 'var(--text-2)', fontSize: '14px', fontWeight: 500, margin: '0 0 6px' }}>
          {label}
        </p>
        <p style={{ color: 'var(--text-3)', fontSize: '12px', margin: 0 }}>
          Drag & drop or <span style={{ color: 'var(--brand)', fontWeight: 500 }}>click to browse</span>
          {' · '}Runs in your browser — files are never uploaded
        </p>
      </div>

      {err && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          marginTop: '8px', padding: '10px 14px',
          background: 'var(--danger-bg)', border: '1px solid var(--danger)',
          borderRadius: 'var(--radius)', fontSize: '13px', color: 'var(--danger)',
        }}>
          <AlertCircle size={14} style={{ flexShrink: 0 }} />
          {err}
          <button
            onClick={(e) => { e.stopPropagation(); setErr('') }}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: '16px', lineHeight: 1 }}
          >×</button>
        </div>
      )}
    </div>
  )
}
