import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Clock, Tag, ArrowRight, Search } from 'lucide-react'
import api from '@/lib/axios'

export default function Blog() {
  const [posts, setPosts] = useState([])
  const [categories, setCategories] = useState([])
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState(null)

  useEffect(() => {
    setLoading(true)
    const params = { page }
    if (activeCategory !== 'all') params.category = activeCategory
    api.get('/api/blog', { params }).then((res) => {
      setPosts(res.data.data || res.data)
      setMeta(res.data.meta || null)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [activeCategory, page])

  useEffect(() => {
    api.get('/api/blog/categories').then((res) => {
      setCategories(res.data)
    }).catch(() => {})
  }, [])

  const filtered = search.trim()
    ? posts.filter((p) =>
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        (p.excerpt || '').toLowerCase().includes(search.toLowerCase())
      )
    : posts

  return (
    <>
      <Helmet>
        <title>Blog — GetFeedio | Tips, Guides & Tool Tutorials</title>
        <meta name="description" content="Read tips, tutorials and guides on using online tools for productivity, finance, and development." />
        <link rel="canonical" href="https://getfeedio.com/blog" />
      </Helmet>

      <div className="page-content">
        <div className="container" style={{ maxWidth: '960px' }}>

          {/* Hero */}
          <section style={{ textAlign: 'center', paddingBottom: 'clamp(32px,4vw,56px)' }}>
            <h1 style={{ fontSize: 'clamp(28px,5vw,44px)', fontWeight: 800, lineHeight: 1.1, marginBottom: '12px', letterSpacing: '-0.03em' }}>
              The GetFeedio Blog
            </h1>
            <p style={{ fontSize: 'clamp(15px,2vw,18px)', color: 'var(--text-2)', lineHeight: 1.65, maxWidth: '480px', margin: '0 auto 24px' }}>
              Tips, tutorials, and guides on using free online tools to work smarter.
            </p>

            {/* Search */}
            <div style={{ position: 'relative', maxWidth: '400px', margin: '0 auto' }}>
              <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
              <input
                type="text"
                placeholder="Search posts…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: '100%', padding: '10px 14px 10px 40px',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', color: 'var(--text)', fontSize: '14px',
                  outline: 'none', boxSizing: 'border-box',
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          </section>

          {/* Category filter */}
          {categories.length > 0 && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '28px' }}>
              <CategoryPill label="All" active={activeCategory === 'all'} onClick={() => { setActiveCategory('all'); setPage(1) }} />
              {categories.map((c) => (
                <CategoryPill key={c.category} label={`${c.category} (${c.count})`} active={activeCategory === c.category}
                  onClick={() => { setActiveCategory(c.category); setPage(1) }} />
              ))}
            </div>
          )}

          {/* Posts */}
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '20px' }}>
              {[1, 2, 3, 4, 5, 6].map((i) => <PostSkeleton key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-3)' }}>
              No posts found.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '20px' }}>
              {filtered.map((post) => <PostCard key={post.slug} post={post} />)}
            </div>
          )}

          {/* Pagination */}
          {meta && meta.last_page > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '40px', paddingBottom: '40px' }}>
              <PagBtn disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</PagBtn>
              <span style={{ padding: '8px 16px', fontSize: '14px', color: 'var(--text-2)' }}>
                {page} / {meta.last_page}
              </span>
              <PagBtn disabled={page === meta.last_page} onClick={() => setPage(page + 1)}>Next →</PagBtn>
            </div>
          )}

        </div>
      </div>
    </>
  )
}

function PostCard({ post }) {
  return (
    <Link to={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
      <article style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)', overflow: 'hidden',
        height: '100%', display: 'flex', flexDirection: 'column',
        transition: 'all 150ms ease',
      }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--brand)'
          e.currentTarget.style.transform = 'translateY(-2px)'
          e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--border)'
          e.currentTarget.style.transform = 'none'
          e.currentTarget.style.boxShadow = 'none'
        }}
      >
        {(post.thumbnail || post.cover_image) ? (
          <img src={post.thumbnail || post.cover_image} alt={post.title}
            style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
        ) : (
          <div style={{ height: '8px', background: 'var(--brand)' }} />
        )}
        <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
          {post.category && (
            <span style={{
              display: 'inline-block', marginBottom: '10px',
              fontSize: '11px', fontWeight: 700, letterSpacing: '0.05em',
              textTransform: 'uppercase', color: 'var(--brand)',
            }}>{post.category}</span>
          )}
          <h2 style={{ fontSize: '16px', fontWeight: 700, lineHeight: 1.4, color: 'var(--text)', marginBottom: '10px', flex: 1 }}>
            {post.title}
          </h2>
          {post.excerpt && (
            <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.65, marginBottom: '16px' }}>
              {post.excerpt}
            </p>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px', color: 'var(--text-3)' }}>
              {post.read_time && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={11} /> {post.read_time} min read
                </span>
              )}
              {post.author_name && <span>{post.author_name}</span>}
            </div>
            <ArrowRight size={14} style={{ color: 'var(--brand)' }} />
          </div>
        </div>
      </article>
    </Link>
  )
}

function CategoryPill({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: '6px 14px', borderRadius: '20px', cursor: 'pointer',
      border: `1px solid ${active ? 'var(--brand)' : 'var(--border)'}`,
      background: active ? 'var(--brand-dim)' : 'transparent',
      color: active ? 'var(--brand)' : 'var(--text-2)',
      fontSize: '13px', fontWeight: active ? 600 : 400,
      transition: 'all 150ms ease',
    }}>
      {label}
    </button>
  )
}

function PostSkeleton() {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-xl)', overflow: 'hidden',
    }}>
      <div style={{ height: '8px', background: 'var(--surface-2)' }} />
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ height: '12px', width: '60px', background: 'var(--surface-2)', borderRadius: '4px' }} />
        <div style={{ height: '16px', background: 'var(--surface-2)', borderRadius: '4px' }} />
        <div style={{ height: '16px', width: '80%', background: 'var(--surface-2)', borderRadius: '4px' }} />
        <div style={{ height: '12px', background: 'var(--surface-2)', borderRadius: '4px', marginTop: '4px' }} />
        <div style={{ height: '12px', width: '90%', background: 'var(--surface-2)', borderRadius: '4px' }} />
      </div>
    </div>
  )
}

function PagBtn({ children, disabled, onClick }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: '8px 18px', borderRadius: 'var(--radius)',
      border: '1px solid var(--border)', background: 'transparent',
      color: disabled ? 'var(--text-3)' : 'var(--text)',
      fontSize: '14px', cursor: disabled ? 'default' : 'pointer',
      opacity: disabled ? 0.5 : 1,
    }}>
      {children}
    </button>
  )
}
