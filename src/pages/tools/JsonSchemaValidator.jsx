import React, { useState, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useToolUsage } from '@/hooks/useToolUsage'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { CheckCircle2, XCircle, Braces, FileJson } from 'lucide-react'

// ── Pure-JS JSON Schema validator ─────────────────────────────────
// Supports: type, required, properties, minLength, maxLength,
//           minimum, maximum, pattern, enum, items, minItems, maxItems

function validateValue(data, schema, path, errors) {
  if (schema === true || schema == null) return
  if (schema === false) { errors.push({ path, message: 'Value is not allowed' }); return }

  // type
  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type]
    const actualType = Array.isArray(data) ? 'array' : data === null ? 'null' : typeof data
    const typeMap = { integer: (v) => typeof v === 'number' && Number.isInteger(v) }
    const ok = types.some(t => t === 'integer' ? typeMap.integer(data) : actualType === t)
    if (!ok) {
      errors.push({ path, message: `must be ${types.join(' or ')} (got ${actualType})` })
      return // further checks will fail
    }
  }

  // enum
  if (schema.enum !== undefined) {
    const match = schema.enum.some(v => JSON.stringify(v) === JSON.stringify(data))
    if (!match) {
      errors.push({ path, message: `must be one of: ${schema.enum.map(v => JSON.stringify(v)).join(', ')}` })
    }
  }

  // string-specific
  if (typeof data === 'string') {
    if (schema.minLength !== undefined && data.length < schema.minLength) {
      errors.push({ path, message: `must be at least ${schema.minLength} characters long (got ${data.length})` })
    }
    if (schema.maxLength !== undefined && data.length > schema.maxLength) {
      errors.push({ path, message: `must be at most ${schema.maxLength} characters long (got ${data.length})` })
    }
    if (schema.pattern !== undefined) {
      try {
        if (!new RegExp(schema.pattern).test(data)) {
          errors.push({ path, message: `must match pattern: ${schema.pattern}` })
        }
      } catch {
        errors.push({ path, message: `invalid pattern: ${schema.pattern}` })
      }
    }
  }

  // number-specific
  if (typeof data === 'number') {
    if (schema.minimum !== undefined && data < schema.minimum) {
      errors.push({ path, message: `must be >= ${schema.minimum} (got ${data})` })
    }
    if (schema.maximum !== undefined && data > schema.maximum) {
      errors.push({ path, message: `must be <= ${schema.maximum} (got ${data})` })
    }
    if (schema.exclusiveMinimum !== undefined && data <= schema.exclusiveMinimum) {
      errors.push({ path, message: `must be > ${schema.exclusiveMinimum} (got ${data})` })
    }
    if (schema.exclusiveMaximum !== undefined && data >= schema.exclusiveMaximum) {
      errors.push({ path, message: `must be < ${schema.exclusiveMaximum} (got ${data})` })
    }
    if (schema.multipleOf !== undefined && data % schema.multipleOf !== 0) {
      errors.push({ path, message: `must be a multiple of ${schema.multipleOf}` })
    }
  }

  // object-specific
  if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
    if (schema.required) {
      for (const key of schema.required) {
        if (!(key in data)) {
          errors.push({ path: path ? `${path}/${key}` : `/${key}`, message: 'is required' })
        }
      }
    }
    if (schema.properties) {
      for (const [key, subSchema] of Object.entries(schema.properties)) {
        if (key in data) {
          validateValue(data[key], subSchema, path ? `${path}/${key}` : `/${key}`, errors)
        }
      }
    }
    if (schema.additionalProperties === false && schema.properties) {
      const allowed = Object.keys(schema.properties)
      for (const key of Object.keys(data)) {
        if (!allowed.includes(key)) {
          errors.push({ path: path ? `${path}/${key}` : `/${key}`, message: `additional property not allowed` })
        }
      }
    }
    if (schema.minProperties !== undefined && Object.keys(data).length < schema.minProperties) {
      errors.push({ path, message: `must have at least ${schema.minProperties} properties` })
    }
    if (schema.maxProperties !== undefined && Object.keys(data).length > schema.maxProperties) {
      errors.push({ path, message: `must have at most ${schema.maxProperties} properties` })
    }
  }

  // array-specific
  if (Array.isArray(data)) {
    if (schema.minItems !== undefined && data.length < schema.minItems) {
      errors.push({ path, message: `must have at least ${schema.minItems} items (got ${data.length})` })
    }
    if (schema.maxItems !== undefined && data.length > schema.maxItems) {
      errors.push({ path, message: `must have at most ${schema.maxItems} items (got ${data.length})` })
    }
    if (schema.items) {
      data.forEach((item, i) => {
        validateValue(item, schema.items, `${path}[${i}]`, errors)
      })
    }
    if (schema.uniqueItems) {
      const seen = new Set()
      data.forEach((item, i) => {
        const key = JSON.stringify(item)
        if (seen.has(key)) errors.push({ path: `${path}[${i}]`, message: 'must be unique' })
        seen.add(key)
      })
    }
  }
}

function validate(schemaJson, dataJson) {
  try {
    const schema = JSON.parse(schemaJson)
    const data = JSON.parse(dataJson)
    const errors = []
    validateValue(data, schema, '', errors)
    return { valid: errors.length === 0, errors }
  } catch (e) {
    return { valid: false, errors: [{ path: '', message: `Parse error: ${e.message}` }] }
  }
}

// ── Example data ──────────────────────────────────────────────────
const EXAMPLE_SCHEMA = JSON.stringify({
  type: 'object',
  required: ['name', 'age', 'email'],
  properties: {
    name: { type: 'string', minLength: 2, maxLength: 50 },
    age: { type: 'integer', minimum: 0, maximum: 120 },
    email: { type: 'string', pattern: '^[\\w.-]+@[\\w.-]+\\.[a-z]{2,}$' },
    role: { type: 'string', enum: ['admin', 'user', 'guest'] },
    tags: { type: 'array', items: { type: 'string' }, maxItems: 5 },
  },
}, null, 2)

const EXAMPLE_VALID = JSON.stringify({
  name: 'Alice',
  age: 30,
  email: 'alice@example.com',
  role: 'admin',
  tags: ['developer', 'designer'],
}, null, 2)

const EXAMPLE_INVALID = JSON.stringify({
  name: 'A',
  age: -5,
  email: 'not-an-email',
  role: 'superuser',
  tags: ['a', 'b', 'c', 'd', 'e', 'f'],
}, null, 2)

export default function JsonSchemaValidator() {
  const { showUpgrade, closeUpgrade, tier, limit, recordUsage } = useToolUsage('json-schema-validator')

  const [schema, setSchema] = useState('')
  const [data, setData] = useState('')
  const [result, setResult] = useState(null) // null | { valid, errors }

  const handleValidate = () => {
    if (!schema.trim() || !data.trim()) return
    recordUsage()
    setResult(validate(schema, data))
  }

  const formatJson = (val, setter) => {
    try {
      setter(JSON.stringify(JSON.parse(val), null, 2))
    } catch { /* leave as-is */ }
  }

  const textareaStyle = {
    width: '100%', minHeight: '260px', padding: '12px 14px',
    borderRadius: 'var(--radius)', border: '1px solid var(--border)',
    background: 'var(--surface-2)', color: 'var(--text)',
    fontSize: '13px', fontFamily: 'var(--font-mono)',
    lineHeight: 1.6, resize: 'vertical', outline: 'none',
    boxSizing: 'border-box',
  }

  const btnSecondary = {
    padding: '5px 12px', borderRadius: 'var(--radius)',
    border: '1px solid var(--border)', background: 'transparent',
    color: 'var(--text-2)', fontSize: '12px', cursor: 'pointer',
  }

  return (
    <ToolWrapper slug="json-schema-validator">
      {/* ── Editors ── */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', maxWidth: '1000px' }}>
        {/* Schema editor */}
        <div style={{ flex: '1 1 380px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Braces size={14} /> JSON Schema
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button style={btnSecondary} onClick={() => formatJson(schema, setSchema)}>Format</button>
              <button style={btnSecondary} onClick={() => setSchema(EXAMPLE_SCHEMA)}>Example</button>
            </div>
          </div>
          <textarea
            value={schema}
            onChange={e => setSchema(e.target.value)}
            placeholder={'{\n  "type": "object",\n  "required": ["name"],\n  "properties": {\n    "name": { "type": "string" }\n  }\n}'}
            style={textareaStyle}
            spellCheck={false}
          />
        </div>

        {/* Data editor */}
        <div style={{ flex: '1 1 380px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FileJson size={14} /> JSON Data
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button style={btnSecondary} onClick={() => formatJson(data, setData)}>Format</button>
              <button style={btnSecondary} onClick={() => setData(EXAMPLE_VALID)}>Valid eg.</button>
              <button style={btnSecondary} onClick={() => setData(EXAMPLE_INVALID)}>Invalid eg.</button>
            </div>
          </div>
          <textarea
            value={data}
            onChange={e => setData(e.target.value)}
            placeholder={'{\n  "name": "Alice"\n}'}
            style={textareaStyle}
            spellCheck={false}
          />
        </div>
      </div>

      {/* ── Validate button ── */}
      <div style={{ marginTop: '16px', maxWidth: '1000px' }}>
        <button
          onClick={handleValidate}
          disabled={!schema.trim() || !data.trim()}
          style={{
            padding: '10px 32px', borderRadius: 'var(--radius)',
            border: 'none', background: 'var(--brand)', color: '#fff',
            fontSize: '14px', fontWeight: 600, cursor: 'pointer',
            opacity: (!schema.trim() || !data.trim()) ? 0.5 : 1,
            transition: 'opacity 150ms ease',
          }}
        >
          Validate
        </button>
      </div>

      {/* ── Results ── */}
      {result && (
        <div style={{ marginTop: '20px', maxWidth: '1000px' }}>
          <div style={{
            padding: '16px 20px',
            borderRadius: 'var(--radius)',
            background: result.valid ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.07)',
            border: `1px solid ${result.valid ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.25)'}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: result.valid ? 0 : '14px' }}>
              {result.valid
                ? <CheckCircle2 size={22} color="#16a34a" />
                : <XCircle size={22} color="#dc2626" />
              }
              <span style={{
                fontSize: '16px', fontWeight: 700,
                color: result.valid ? '#16a34a' : '#dc2626',
              }}>
                {result.valid ? 'Valid JSON — passes all schema rules' : `Invalid — ${result.errors.length} error${result.errors.length !== 1 ? 's' : ''} found`}
              </span>
            </div>

            {!result.valid && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {result.errors.map((err, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: '10px', alignItems: 'baseline',
                    padding: '8px 12px',
                    background: 'rgba(239,68,68,0.06)',
                    borderRadius: 'calc(var(--radius) - 2px)',
                    borderLeft: '3px solid #dc2626',
                  }}>
                    <code style={{
                      fontFamily: 'var(--font-mono)', fontSize: '12px',
                      color: '#dc2626', flexShrink: 0, fontWeight: 600,
                    }}>
                      {err.path || '/'}
                    </code>
                    <span style={{ fontSize: '13px', color: 'var(--text-2)' }}>{err.message}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Supported keywords hint ── */}
      <div style={{ marginTop: '20px', maxWidth: '1000px' }}>
        <p style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: 1.7 }}>
          Supported keywords: <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surface-2)', padding: '1px 5px', borderRadius: '3px' }}>type</code>{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surface-2)', padding: '1px 5px', borderRadius: '3px' }}>required</code>{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surface-2)', padding: '1px 5px', borderRadius: '3px' }}>properties</code>{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surface-2)', padding: '1px 5px', borderRadius: '3px' }}>minLength / maxLength</code>{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surface-2)', padding: '1px 5px', borderRadius: '3px' }}>minimum / maximum</code>{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surface-2)', padding: '1px 5px', borderRadius: '3px' }}>pattern</code>{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surface-2)', padding: '1px 5px', borderRadius: '3px' }}>enum</code>{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surface-2)', padding: '1px 5px', borderRadius: '3px' }}>items</code>{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surface-2)', padding: '1px 5px', borderRadius: '3px' }}>minItems / maxItems</code>{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surface-2)', padding: '1px 5px', borderRadius: '3px' }}>uniqueItems</code>{' '}
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surface-2)', padding: '1px 5px', borderRadius: '3px' }}>additionalProperties</code>
        </p>
      </div>

      <UpgradeModal open={showUpgrade} onClose={closeUpgrade} tier={tier} limit={limit} />
    </ToolWrapper>
  )
}
