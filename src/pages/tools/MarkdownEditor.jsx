import React, { useState, useEffect, useRef, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { marked } from 'marked'
import { Bold, Italic, Heading, Code, Quote, List, Link, Image, Copy, Download } from 'lucide-react'

marked.setOptions({ breaks: true, gfm: true })

const TOOLBAR_ITEMS = [
  { icon: Bold,    label: 'Bold',    syntax: '**',    wrap: true,  placeholder: 'bold text' },
  { icon: Italic,  label: 'Italic',  syntax: '_',     wrap: true,  placeholder: 'italic text' },
  { icon: Heading, label: 'Heading', prefix: '## ',   wrap: false, placeholder: 'Heading' },
  { icon: Code,    label: 'Code',    syntax: '`',     wrap: true,  placeholder: 'code' },
  { icon: Quote,   label: 'Quote',   prefix: '> ',    wrap: false, placeholder: 'Quote' },
  { icon: List,    label: 'List',    prefix: '- ',    wrap: false, placeholder: 'List item' },
  { icon: Link,    label: 'Link',    template: '[{text}](url)',    placeholder: 'link text' },
  { icon: Image,   label: 'Image',   template: '![{text}](url)',   placeholder: 'alt text' },
]

const SAMPLE_MD = `# Welcome to Markdown Editor

Write **Markdown** on the left, see the *live preview* on the right.

## Features

- Live preview with sync scroll
- Toolbar shortcuts for common formatting
- Export as **.md** or **.html**
- Auto-saves to localStorage

## Code Example

\`\`\`js
function greet(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`

> "The best tool is the one you actually use." — Anonymous

[Visit GetFeedio](https://getfeedio.com)
`

function wordCount(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const chars = text.length
  const minutes = Math.ceil(words / 200)
  return { words, chars, minutes }
}

export default function MarkdownEditor() {
  const [md, setMd] = useState(() => {
    try { return localStorage.getItem('gf_markdown_editor') || SAMPLE_MD } catch { return SAMPLE_MD }
  })
  const [copiedHTML, setCopiedHTML] = useState(false)
  const editorRef = useRef(null)
  const previewRef = useRef(null)
  const syncingRef = useRef(null)

  useEffect(() => {
    localStorage.setItem('gf_markdown_editor', md)
  }, [md])

  const html = marked.parse(md)
  const stats = wordCount(md)

  // Sync scroll
  const handleEditorScroll = () => {
    if (syncingRef.current === 'preview') return
    const editor = editorRef.current
    const preview = previewRef.current
    if (!editor || !preview) return
    syncingRef.current = 'editor'
    const ratio = editor.scrollTop / (editor.scrollHeight - editor.clientHeight || 1)
    preview.scrollTop = ratio * (preview.scrollHeight - preview.clientHeight)
    clearTimeout(syncingRef._timer)
    syncingRef._timer = setTimeout(() => { syncingRef.current = null }, 100)
  }

  const handlePreviewScroll = () => {
    if (syncingRef.current === 'editor') return
    const editor = editorRef.current
    const preview = previewRef.current
    if (!editor || !preview) return
    syncingRef.current = 'preview'
    const ratio = preview.scrollTop / (preview.scrollHeight - preview.clientHeight || 1)
    editor.scrollTop = ratio * (editor.scrollHeight - editor.clientHeight)
    clearTimeout(syncingRef._timer)
    syncingRef._timer = setTimeout(() => { syncingRef.current = null }, 100)
  }

  const applyToolbar = (item) => {
    const el = editorRef.current
    if (!el) return

    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = md.slice(start, end)
    let newText = md
    let newStart = start
    let newEnd = end

    if (item.wrap) {
      const s = item.syntax
      if (selected) {
        const replacement = `${s}${selected}${s}`
        newText = md.slice(0, start) + replacement + md.slice(end)
        newStart = start + s.length
        newEnd = end + s.length
      } else {
        const replacement = `${s}${item.placeholder}${s}`
        newText = md.slice(0, start) + replacement + md.slice(end)
        newStart = start + s.length
        newEnd = start + s.length + item.placeholder.length
      }
    } else if (item.prefix) {
      const replacement = item.prefix + (selected || item.placeholder)
      newText = md.slice(0, start) + replacement + md.slice(end)
      newStart = start + item.prefix.length
      newEnd = selected ? start + replacement.length : start + item.prefix.length + item.placeholder.length
    } else if (item.template) {
      const filled = item.template.replace('{text}', selected || item.placeholder)
      newText = md.slice(0, start) + filled + md.slice(end)
      newStart = start
      newEnd = start + filled.length
    }

    setMd(newText)
    setTimeout(() => {
      el.focus()
      el.setSelectionRange(newStart, newEnd)
    }, 0)
  }

  const copyHTML = () => {
    navigator.clipboard.writeText(html).then(() => {
      setCopiedHTML(true)
      setTimeout(() => setCopiedHTML(false), 2000)
    })
  }

  const downloadMd = () => {
    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'document.md'; a.click()
    URL.revokeObjectURL(url)
  }

  const downloadHTML = () => {
    const full = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Document</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 800px; margin: 0 auto; padding: 40px 20px; line-height: 1.7; color: #1a1a1a; }
    h1,h2,h3,h4 { margin-top: 1.5em; }
    pre { background: #f5f5f5; padding: 16px; border-radius: 6px; overflow-x: auto; }
    code { background: #f5f5f5; padding: 2px 6px; border-radius: 3px; font-family: monospace; }
    pre code { background: none; padding: 0; }
    blockquote { border-left: 4px solid #d0d0d0; margin: 0; padding-left: 16px; color: #666; }
    a { color: #2e7eef; }
    img { max-width: 100%; }
    table { border-collapse: collapse; width: 100%; }
    td, th { border: 1px solid #ddd; padding: 8px; }
    th { background: #f5f5f5; }
  </style>
</head>
<body>
${html}
</body>
</html>`
    const blob = new Blob([full], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'document.html'; a.click()
    URL.revokeObjectURL(url)
  }

  const btnStyle = (active) => ({
    padding: '5px 10px', borderRadius: 'var(--radius)',
    border: `1px solid ${active ? 'var(--brand)' : 'var(--border)'}`,
    background: active ? 'var(--brand-dim)' : 'transparent',
    color: active ? 'var(--brand)' : 'var(--text-2)',
    cursor: 'pointer', display: 'flex', alignItems: 'center',
    gap: '4px', fontSize: '12px', fontWeight: 500,
    transition: 'all 150ms ease',
  })

  return (
    <ToolWrapper slug="markdown-editor">
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '4px',
        padding: '8px 12px', background: 'var(--surface)',
        border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
        marginBottom: '12px', flexWrap: 'wrap',
      }}>
        {TOOLBAR_ITEMS.map((item, i) => {
          const Icon = item.icon
          return (
            <React.Fragment key={item.label}>
              {(i === 2 || i === 3 || i === 4 || i === 6) && (
                <div style={{ width: '1px', height: '20px', background: 'var(--border)', margin: '0 4px' }} />
              )}
              <button
                onClick={() => applyToolbar(item)}
                title={item.label}
                style={{
                  padding: '5px 8px', borderRadius: 'var(--radius)',
                  border: '1px solid transparent', background: 'transparent',
                  color: 'var(--text-2)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '4px',
                  fontSize: '12px', fontWeight: 600, transition: 'all 150ms ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-2)'; e.currentTarget.style.borderColor = 'var(--border)' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent' }}
              >
                <Icon size={14} />
                <span style={{ display: 'none' }}>{item.label}</span>
              </button>
            </React.Fragment>
          )
        })}

        <div style={{ flex: 1 }} />

        {/* Action buttons */}
        <button onClick={copyHTML} style={btnStyle(copiedHTML)}>
          <Copy size={12} /> {copiedHTML ? 'Copied!' : 'Copy HTML'}
        </button>
        <button onClick={downloadMd} style={btnStyle(false)}>
          <Download size={12} /> .md
        </button>
        <button onClick={downloadHTML} style={btnStyle(false)}>
          <Download size={12} /> .html
        </button>
      </div>

      {/* Editor / Preview split */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>

        {/* Editor */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
          <div style={{
            padding: '6px 12px', background: 'var(--surface)',
            border: '1px solid var(--border)', borderBottom: 'none',
            borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0',
            fontSize: '11px', fontWeight: 700, color: 'var(--text-3)',
            textTransform: 'uppercase', letterSpacing: '0.08em',
          }}>
            Markdown
          </div>
          <textarea
            ref={editorRef}
            value={md}
            onChange={e => setMd(e.target.value)}
            onScroll={handleEditorScroll}
            spellCheck={false}
            style={{
              width: '100%', height: '540px', padding: '16px',
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
              color: 'var(--text)', fontSize: '13px', lineHeight: '1.75',
              fontFamily: '"Fira Code", "Cascadia Code", "Consolas", monospace',
              outline: 'none', resize: 'vertical', boxSizing: 'border-box',
              overflowY: 'scroll',
            }}
          />
        </div>

        {/* Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
          <div style={{
            padding: '6px 12px', background: 'var(--surface)',
            border: '1px solid var(--border)', borderBottom: 'none',
            borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0',
            fontSize: '11px', fontWeight: 700, color: 'var(--text-3)',
            textTransform: 'uppercase', letterSpacing: '0.08em',
          }}>
            Preview
          </div>
          <div
            ref={previewRef}
            onScroll={handlePreviewScroll}
            style={{
              height: '540px', padding: '20px 24px', overflowY: 'scroll',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
              boxSizing: 'border-box',
            }}
          >
            <style>{`
              .md-preview h1 { font-size: 1.8em; font-weight: 700; color: var(--text); margin: 0 0 16px; border-bottom: 1px solid var(--border); padding-bottom: 8px; }
              .md-preview h2 { font-size: 1.4em; font-weight: 700; color: var(--text); margin: 24px 0 12px; }
              .md-preview h3 { font-size: 1.15em; font-weight: 600; color: var(--text); margin: 20px 0 8px; }
              .md-preview h4 { font-size: 1em; font-weight: 600; color: var(--text); margin: 16px 0 6px; }
              .md-preview p { margin: 0 0 14px; color: var(--text); line-height: 1.75; font-size: 14px; }
              .md-preview a { color: var(--brand); text-decoration: none; }
              .md-preview a:hover { text-decoration: underline; }
              .md-preview strong { font-weight: 700; color: var(--text); }
              .md-preview em { font-style: italic; color: var(--text-2); }
              .md-preview code { background: var(--surface-2); border: 1px solid var(--border); padding: 1px 5px; border-radius: 3px; font-family: monospace; font-size: 12px; color: var(--brand); }
              .md-preview pre { background: var(--surface-2); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px; overflow-x: auto; margin: 0 0 16px; }
              .md-preview pre code { background: none; border: none; padding: 0; color: var(--text); font-size: 12px; line-height: 1.7; }
              .md-preview blockquote { border-left: 3px solid var(--brand); margin: 0 0 16px; padding: 8px 16px; background: var(--brand-dim); border-radius: 0 var(--radius) var(--radius) 0; }
              .md-preview blockquote p { color: var(--text-2); margin: 0; }
              .md-preview ul, .md-preview ol { margin: 0 0 14px; padding-left: 24px; color: var(--text); line-height: 1.75; font-size: 14px; }
              .md-preview li { margin-bottom: 4px; }
              .md-preview hr { border: none; border-top: 1px solid var(--border); margin: 20px 0; }
              .md-preview img { max-width: 100%; border-radius: var(--radius); }
              .md-preview table { border-collapse: collapse; width: 100%; margin: 0 0 16px; font-size: 13px; }
              .md-preview th { background: var(--surface-2); border: 1px solid var(--border); padding: 8px 12px; font-weight: 600; color: var(--text); text-align: left; }
              .md-preview td { border: 1px solid var(--border); padding: 8px 12px; color: var(--text-2); }
              .md-preview tr:hover td { background: var(--surface-2); }
            `}</style>
            <div
              className="md-preview"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div style={{
        marginTop: '10px', display: 'flex', gap: '20px',
        padding: '8px 16px', background: 'var(--surface)',
        border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
        flexWrap: 'wrap',
      }}>
        {[
          { label: 'Words', value: stats.words },
          { label: 'Characters', value: stats.chars },
          { label: 'Reading time', value: `~${stats.minutes} min` },
        ].map(s => (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{s.label}:</span>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{s.value}</span>
          </div>
        ))}
      </div>
    </ToolWrapper>
  )
}
