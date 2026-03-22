import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Helmet } from 'react-helmet-async'
import { Plus, Edit2, Trash2, Eye, EyeOff, Upload, X, RefreshCw,
  Bold, Italic, Underline, List, ListOrdered, Heading2, Heading3,
  Quote, Minus, Link, Code, Type } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import api from '@/lib/axios'

const CATEGORIES = ['Developer Tools', 'Finance', 'Productivity', 'Design', 'India Tools', 'Guides']

/* ──────────────────────────────────────────────────────────
   LIST VIEW
────────────────────────────────────────────────────────── */
export default function AdminBlog() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('all')

  const load = () => {
    setLoading(true)
    const params = filter !== 'all' ? { status: filter } : {}
    api.get('/api/admin/blog', { params }).then((res) => {
      setPosts(res.data.data || res.data)
    }).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filter])

  const handleDelete = async (id) => {
    if (!confirm('Delete this post? This cannot be undone.')) return
    await api.delete(`/api/admin/blog/${id}`)
    load()
  }

  const handleToggleStatus = async (post) => {
    const newStatus = post.status === 'published' ? 'draft' : 'published'
    await api.put(`/api/admin/blog/${post.id}`, { ...post, status: newStatus })
    load()
  }

  if (editing) {
    return <BlogEditor
      postId={editing === 'new' ? null : editing}
      onSaved={() => { setEditing(null); load() }}
      onCancel={() => setEditing(null)}
    />
  }

  return (
    <>
      <Helmet><title>Blog — Admin | GetFeedio</title></Helmet>

      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '4px' }}>Blog Posts</h1>
            <p style={{ color: 'var(--text-2)', fontSize: '14px' }}>{posts.length} posts</p>
          </div>
          <Button variant="primary" onClick={() => setEditing('new')}>
            <Plus size={15} /> New post
          </Button>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: '3px', width: 'fit-content', border: '1px solid var(--border)' }}>
          {['all', 'published', 'draft'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '6px 14px', borderRadius: 'calc(var(--radius) - 2px)',
              border: 'none', cursor: 'pointer',
              background: filter === f ? 'var(--surface)' : 'transparent',
              color: filter === f ? 'var(--text)' : 'var(--text-3)',
              fontSize: '13px', fontWeight: filter === f ? 600 : 400,
              textTransform: 'capitalize',
              boxShadow: filter === f ? 'var(--shadow-sm)' : 'none',
            }}>{f}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ color: 'var(--text-3)', padding: '40px 0', textAlign: 'center' }}>Loading…</div>
        ) : posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <p style={{ color: 'var(--text-3)', marginBottom: '16px' }}>No posts yet.</p>
            <Button variant="primary" onClick={() => setEditing('new')}><Plus size={15} /> Write your first post</Button>
          </div>
        ) : (
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--text-2)' }}>Post</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--text-2)', width: '120px' }} className="hide-mobile">Category</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, color: 'var(--text-2)', width: '100px' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600, color: 'var(--text-2)', width: '110px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post, i) => (
                  <tr key={post.id} style={{ borderBottom: i === posts.length - 1 ? 'none' : '1px solid var(--border)', background: i % 2 === 1 ? 'var(--surface-2)' : 'transparent' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {post.thumbnail && (
                          <img src={post.thumbnail} alt="" style={{ width: '40px', height: '40px', borderRadius: 'var(--radius)', objectFit: 'cover', flexShrink: 0 }} />
                        )}
                        <div>
                          <div style={{ fontWeight: 500, color: 'var(--text)', marginBottom: '2px' }}>{post.title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>/{post.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', color: 'var(--text-2)', fontSize: '13px' }} className="hide-mobile">{post.category || '—'}</td>
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <span style={{
                        fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '20px',
                        background: post.status === 'published' ? 'rgba(34,197,94,0.12)' : 'var(--surface-3)',
                        color: post.status === 'published' ? '#16a34a' : 'var(--text-3)',
                      }}>{post.status}</span>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                        <IconBtn title={post.status === 'published' ? 'Unpublish' : 'Publish'} onClick={() => handleToggleStatus(post)}>
                          {post.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                        </IconBtn>
                        <IconBtn title="Edit" onClick={() => setEditing(post.id)}><Edit2 size={14} /></IconBtn>
                        <IconBtn title="Delete" danger onClick={() => handleDelete(post.id)}><Trash2 size={14} /></IconBtn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}

/* ──────────────────────────────────────────────────────────
   EDITOR
────────────────────────────────────────────────────────── */
const EMPTY = {
  title: '', slug: '', excerpt: '', content: '',
  thumbnail: '', cover_image: '',
  category: '', tags: '',
  meta_title: '', meta_description: '',
  status: 'draft', read_time: 5, author_name: 'GetFeedio Team',
}

function BlogEditor({ postId, onSaved, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [uploadingThumb, setUploadingThumb] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [slugManual, setSlugManual] = useState(false) // user has manually edited slug

  useEffect(() => {
    if (!postId) return
    api.get(`/api/admin/blog/${postId}`).then((res) => {
      const p = res.data
      setForm({
        title:            p.title || '',
        slug:             p.slug || '',
        excerpt:          p.excerpt || '',
        content:          p.content || '',
        thumbnail:        p.thumbnail || '',
        cover_image:      p.cover_image || '',
        category:         p.category || '',
        tags:             Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags || ''),
        meta_title:       p.meta_title || '',
        meta_description: p.meta_description || '',
        status:           p.status || 'draft',
        read_time:        p.read_time || 5,
        author_name:      p.author_name || 'GetFeedio Team',
      })
      setSlugManual(true) // existing post — don't auto-overwrite slug
    })
  }, [postId])

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }))

  // Auto-generate slug from title (only when user hasn't manually edited it)
  const handleTitleChange = (val) => {
    set('title', val)
    if (!slugManual) {
      const auto = val.toLowerCase().trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
      set('slug', auto)
    }
  }

  const uploadImage = async (file, field, setUploading) => {
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await api.post('/api/admin/blog/upload-image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      set(field, res.data.url)
    } catch {
      setError('Image upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (status) => {
    setSaving(true)
    setError('')
    const payload = {
      ...form,
      status,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      read_time: parseInt(form.read_time) || 5,
    }
    try {
      if (postId) {
        await api.put(`/api/admin/blog/${postId}`, payload)
      } else {
        await api.post('/api/admin/blog', payload)
      }
      onSaved()
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  const metaTitleLeft = 60 - (form.meta_title || '').length
  const metaDescLeft = 160 - (form.meta_description || '').length

  return (
    <div>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700 }}>{postId ? 'Edit post' : 'New post'}</h1>
        <button onClick={onCancel} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px' }}>
          <X size={16} /> Cancel
        </button>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'var(--danger-bg)', border: '1px solid var(--danger)', borderRadius: 'var(--radius)', color: 'var(--danger)', fontSize: '14px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px', alignItems: 'start' }}>

        {/* ── Left: main content ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>

          {/* Title */}
          <Section label="Title">
            <input
              type="text"
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Post title…"
              style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
            />
          </Section>

          {/* Slug */}
          <Section label="Slug" hint="URL path for this post. Auto-filled from title — edit to customise.">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-3)', whiteSpace: 'nowrap' }}>getfeedio.com/blog/</span>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => { setSlugManual(true); set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-')) }}
                placeholder="post-slug"
                style={{ ...inputStyle, flex: 1, fontFamily: 'var(--font-mono)', fontSize: '13px' }}
                onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              />
              <button
                onClick={() => { setSlugManual(false); handleTitleChange(form.title) }}
                title="Re-generate from title"
                style={{ padding: '9px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'transparent', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', alignItems: 'center' }}
              >
                <RefreshCw size={13} />
              </button>
            </div>
          </Section>

          {/* Excerpt */}
          <Section label="Excerpt" hint="Short summary shown in listing cards.">
            <textarea
              value={form.excerpt}
              onChange={(e) => set('excerpt', e.target.value)}
              placeholder="Brief description of this post…"
              rows={2}
              style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
              onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
            />
          </Section>

          {/* Content */}
          <Section label="Content" hint="Paste from Google Docs, Word, or type directly.">
            <RichTextEditor
              value={form.content}
              onChange={(html) => set('content', html)}
            />
          </Section>

          {/* SEO section */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginTop: '4px' }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
              <div style={{ fontWeight: 600, fontSize: '14px' }}>SEO</div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' }}>Controls how this post appears in search results</div>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label style={labelStyle}>Meta title</label>
                  <span style={{ fontSize: '11px', color: metaTitleLeft < 0 ? 'var(--danger)' : 'var(--text-3)' }}>
                    {metaTitleLeft < 0 ? `${-metaTitleLeft} over` : `${metaTitleLeft} left`} (60 chars ideal)
                  </span>
                </div>
                <input
                  type="text"
                  value={form.meta_title}
                  onChange={(e) => set('meta_title', e.target.value)}
                  placeholder={form.title || 'SEO title (leave blank to use post title)'}
                  style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label style={labelStyle}>Meta description</label>
                  <span style={{ fontSize: '11px', color: metaDescLeft < 0 ? 'var(--danger)' : 'var(--text-3)' }}>
                    {metaDescLeft < 0 ? `${-metaDescLeft} over` : `${metaDescLeft} left`} (160 chars ideal)
                  </span>
                </div>
                <textarea
                  value={form.meta_description}
                  onChange={(e) => set('meta_description', e.target.value)}
                  placeholder={form.excerpt || 'Short description for search engines…'}
                  rows={3}
                  style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              {/* SERP preview */}
              {(form.title || form.meta_title) && (
                <div style={{ padding: '14px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Search preview</div>
                  <div style={{ fontSize: '18px', color: '#1a0dab', fontWeight: 400, lineHeight: 1.3, marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {form.meta_title || form.title}
                  </div>
                  <div style={{ fontSize: '13px', color: '#006621', marginBottom: '4px' }}>
                    https://getfeedio.com/blog/{form.slug || 'post-slug'}
                  </div>
                  <div style={{ fontSize: '13px', color: '#545454', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {form.meta_description || form.excerpt || 'No description set.'}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Right: sidebar ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

          {/* Publish box */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: '14px' }}>Publish</div>
            <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Button variant="primary" size="sm" style={{ width: '100%', justifyContent: 'center' }} loading={saving} onClick={() => handleSave('published')}>
                Publish now
              </Button>
              <Button variant="ghost" size="sm" style={{ width: '100%', justifyContent: 'center' }} onClick={() => handleSave('draft')}>
                Save as draft
              </Button>
            </div>
          </div>

          {/* Thumbnail */}
          <ImageUploadBox
            label="Thumbnail"
            hint="Shown in listing cards (recommended 400×250px)"
            value={form.thumbnail}
            uploading={uploadingThumb}
            onUpload={(file) => uploadImage(file, 'thumbnail', setUploadingThumb)}
            onClear={() => set('thumbnail', '')}
          />

          {/* Cover image */}
          <ImageUploadBox
            label="Cover image"
            hint="Hero image at top of article (recommended 1200×630px)"
            value={form.cover_image}
            uploading={uploadingCover}
            onUpload={(file) => uploadImage(file, 'cover_image', setUploadingCover)}
            onClear={() => set('cover_image', '')}
          />

          {/* Post settings */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: '14px' }}>Post settings</div>
            <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>

              <div>
                <label style={labelStyle}>Category</label>
                <select value={form.category} onChange={(e) => set('category', e.target.value)} style={{ ...inputStyle, cursor: 'pointer', marginTop: '5px' }}>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Tags <span style={{ fontWeight: 400, color: 'var(--text-3)' }}>(comma separated)</span></label>
                <input
                  type="text" value={form.tags}
                  onChange={(e) => set('tags', e.target.value)}
                  placeholder="tools, india, finance"
                  style={{ ...inputStyle, marginTop: '5px' }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <div>
                <label style={labelStyle}>Author</label>
                <input
                  type="text" value={form.author_name}
                  onChange={(e) => set('author_name', e.target.value)}
                  style={{ ...inputStyle, marginTop: '5px' }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <div>
                <label style={labelStyle}>Read time (min)</label>
                <input
                  type="number" min={1} max={60} value={form.read_time}
                  onChange={(e) => set('read_time', e.target.value)}
                  style={{ ...inputStyle, marginTop: '5px', width: '80px' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Reusable image upload box ── */
function ImageUploadBox({ label, hint, value, uploading, onUpload, onClear }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontWeight: 600, fontSize: '14px' }}>{label}</div>
        {hint && <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '2px' }}>{hint}</div>}
      </div>
      <div style={{ padding: '14px 16px' }}>
        {value ? (
          <div style={{ position: 'relative' }}>
            <img src={value} alt="" style={{ width: '100%', borderRadius: 'var(--radius)', objectFit: 'cover', maxHeight: '130px' }} />
            <button onClick={onClear} style={{
              position: 'absolute', top: '4px', right: '4px', background: 'rgba(0,0,0,0.65)',
              border: 'none', borderRadius: '50%', width: '22px', height: '22px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff',
            }}>
              <X size={11} />
            </button>
          </div>
        ) : (
          <label style={{ cursor: uploading ? 'wait' : 'pointer', display: 'block' }}>
            <input type="file" accept="image/*" style={{ display: 'none' }}
              onChange={(e) => { if (e.target.files?.[0]) onUpload(e.target.files[0]) }}
              disabled={uploading}
            />
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px',
              padding: '20px', borderRadius: 'var(--radius)',
              border: '1.5px dashed var(--border)', color: 'var(--text-3)',
              fontSize: '13px', cursor: 'pointer', minHeight: '80px',
            }}>
              <Upload size={18} style={{ color: 'var(--text-3)' }} />
              {uploading ? 'Uploading…' : 'Click to upload'}
            </div>
          </label>
        )}
      </div>
    </div>
  )
}

/* ── Shared section wrapper ── */
function Section({ label, hint, children }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '8px' }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
        <span style={{ fontWeight: 600, fontSize: '14px' }}>{label}</span>
        {hint && <span style={{ fontSize: '12px', color: 'var(--text-3)', marginLeft: '8px' }}>{hint}</span>}
      </div>
      <div style={{ padding: '14px 16px' }}>{children}</div>
    </div>
  )
}

/* ── Icon button ── */
function IconBtn({ children, onClick, title, danger = false }) {
  return (
    <button onClick={onClick} title={title} style={{
      width: '30px', height: '30px', borderRadius: 'var(--radius)',
      border: '1px solid var(--border)', background: 'transparent',
      color: danger ? 'var(--danger)' : 'var(--text-2)',
      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'all 150ms ease',
    }}
      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
    >
      {children}
    </button>
  )
}

/* ──────────────────────────────────────────────────────────
   RICH TEXT EDITOR  (Google Docs paste-friendly)
────────────────────────────────────────────────────────── */

/** Strip Google Docs / Word proprietary markup, keep semantic tags */
function cleanPastedHtml(html) {
  const div = document.createElement('div')
  div.innerHTML = html

  // Remove Google Docs wrapper spans and MS Word conditionals
  div.querySelectorAll('style, script, meta, [class*="Mso"], [class*="google"]').forEach(el => el.remove())

  // Walk all elements and strip inline styles + non-semantic attrs
  div.querySelectorAll('*').forEach(el => {
    el.removeAttribute('style')
    el.removeAttribute('class')
    el.removeAttribute('id')
    el.removeAttribute('dir')
    el.removeAttribute('lang')
    el.removeAttribute('data-pm-slice')
    // Unwrap meaningless spans — keep semantic tags only
    if (el.tagName === 'SPAN' && !el.getAttribute('href')) {
      el.replaceWith(...el.childNodes)
    }
  })

  // Collapse nested empty tags
  div.querySelectorAll('p, li, h1, h2, h3, h4').forEach(el => {
    if (!el.textContent.trim() && !el.querySelector('img')) el.remove()
  })

  // Google Docs uses <h1> for the doc title — downgrade to h2
  div.querySelectorAll('h1').forEach(el => {
    const h2 = document.createElement('h2')
    h2.innerHTML = el.innerHTML
    el.replaceWith(h2)
  })

  return div.innerHTML
}

function RichTextEditor({ value, onChange }) {
  const editorRef = useRef(null)
  const isComposing = useRef(false)
  const lastValue = useRef(value)

  // Only set innerHTML when value changes from outside (e.g. loading a post)
  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    if (value !== lastValue.current) {
      el.innerHTML = value || ''
      lastValue.current = value
    }
  }, [value])

  const emit = useCallback(() => {
    const html = editorRef.current?.innerHTML || ''
    lastValue.current = html
    onChange(html)
  }, [onChange])

  const handlePaste = useCallback((e) => {
    e.preventDefault()
    const html = e.clipboardData.getData('text/html')
    if (html) {
      const clean = cleanPastedHtml(html)
      document.execCommand('insertHTML', false, clean)
    } else {
      // Plain text fallback — wrap lines in <p>
      const text = e.clipboardData.getData('text/plain')
      const wrapped = text.split(/\n+/).filter(Boolean).map(l => `<p>${l}</p>`).join('')
      document.execCommand('insertHTML', false, wrapped || text)
    }
    emit()
  }, [emit])

  const exec = (cmd, value = null) => {
    editorRef.current?.focus()
    document.execCommand(cmd, false, value)
    emit()
  }

  const TOOLBAR = [
    { icon: <Bold size={14} />, cmd: 'bold', title: 'Bold (Ctrl+B)' },
    { icon: <Italic size={14} />, cmd: 'italic', title: 'Italic (Ctrl+I)' },
    { icon: <Underline size={14} />, cmd: 'underline', title: 'Underline (Ctrl+U)' },
    null, // divider
    { icon: <Type size={14} />, cmd: 'formatBlock', value: 'p', title: 'Paragraph' },
    { icon: <Heading2 size={14} />, cmd: 'formatBlock', value: 'h2', title: 'Heading 2' },
    { icon: <Heading3 size={14} />, cmd: 'formatBlock', value: 'h3', title: 'Heading 3' },
    null,
    { icon: <List size={14} />, cmd: 'insertUnorderedList', title: 'Bullet list' },
    { icon: <ListOrdered size={14} />, cmd: 'insertOrderedList', title: 'Numbered list' },
    { icon: <Quote size={14} />, cmd: 'formatBlock', value: 'blockquote', title: 'Quote' },
    { icon: <Code size={14} />, cmd: 'formatBlock', value: 'pre', title: 'Code block' },
    null,
    { icon: <Minus size={14} />, cmd: 'insertHorizontalRule', title: 'Divider' },
  ]

  const handleLink = () => {
    const sel = window.getSelection()
    if (sel && sel.toString().trim()) {
      const url = prompt('Enter URL:', 'https://')
      if (url) exec('createLink', url)
    } else {
      alert('Select some text first, then click Link.')
    }
  }

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: 'var(--surface-2)' }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '2px', flexWrap: 'wrap',
        padding: '8px 10px',
        background: 'var(--surface)', borderBottom: '1px solid var(--border)',
      }}>
        {TOOLBAR.map((btn, i) =>
          btn === null ? (
            <div key={i} style={{ width: '1px', height: '20px', background: 'var(--border)', margin: '0 4px' }} />
          ) : (
            <button
              key={btn.cmd + (btn.value || '')}
              title={btn.title}
              onMouseDown={(e) => {
                e.preventDefault() // don't blur editor
                exec(btn.cmd, btn.value || null)
              }}
              style={{
                width: '30px', height: '28px', borderRadius: '5px',
                border: 'none', background: 'transparent', cursor: 'pointer',
                color: 'var(--text-2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'background 100ms ease',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              {btn.icon}
            </button>
          )
        )}
        {/* Link button */}
        <button
          title="Insert link"
          onMouseDown={(e) => { e.preventDefault(); handleLink() }}
          style={{
            width: '30px', height: '28px', borderRadius: '5px',
            border: 'none', background: 'transparent', cursor: 'pointer',
            color: 'var(--text-2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 100ms ease',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
        >
          <Link size={14} />
        </button>
      </div>

      {/* Editable area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        onPaste={handlePaste}
        onCompositionStart={() => { isComposing.current = true }}
        onCompositionEnd={() => { isComposing.current = false; emit() }}
        onKeyUp={() => { if (!isComposing.current) emit() }}
        style={{
          minHeight: '420px', padding: '20px',
          outline: 'none', fontSize: '15px', lineHeight: 1.8,
          color: 'var(--text)', caretColor: 'var(--brand)',
          overflowY: 'auto',
        }}
        data-placeholder="Paste from Google Docs, type, or use the toolbar above…"
      />

      {/* Char count */}
      <div style={{ padding: '6px 12px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>
          Tip: Paste directly from Google Docs — formatting is preserved automatically
        </span>
        <span style={{ fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
          {(value || '').replace(/<[^>]+>/g, '').length} chars
        </span>
      </div>
    </div>
  )
}

/* ── Shared styles ── */
const inputStyle = {
  width: '100%', padding: '9px 12px', boxSizing: 'border-box',
  background: 'var(--surface-2)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '14px', outline: 'none',
}

const labelStyle = {
  fontSize: '13px', fontWeight: 500, color: 'var(--text-2)', display: 'block',
}
