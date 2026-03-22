import React, { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Clock, Tag, ArrowLeft, Share2, Twitter, Link2 } from 'lucide-react'
import api from '@/lib/axios'

export default function BlogPost() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setLoading(true)
    api.get(`/api/blog/${slug}`).then((res) => {
      setPost(res.data)
      // Fetch related posts from same category
      if (res.data.category) {
        api.get('/api/blog', { params: { category: res.data.category, per_page: 3 } }).then((r) => {
          const list = r.data.data || r.data
          setRelated(list.filter((p) => p.slug !== slug).slice(0, 3))
        }).catch(() => {})
      }
    }).catch(() => {
      navigate('/blog', { replace: true })
    }).finally(() => setLoading(false))
  }, [slug])

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  if (loading) {
    return (
      <div className="page-content">
        <div className="container" style={{ maxWidth: '760px', paddingTop: '40px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{ height: i === 1 ? '40px' : '16px', background: 'var(--surface-2)', borderRadius: '6px', width: i === 2 ? '60%' : '100%' }} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!post) return null

  const tags = Array.isArray(post.tags) ? post.tags : (post.tags ? [post.tags] : [])

  return (
    <>
      <Helmet>
        <title>{post.meta_title || post.title} — GetFeedio Blog</title>
        <meta name="description" content={post.meta_description || post.excerpt || post.title} />
        {(post.thumbnail || post.cover_image) && <meta property="og:image" content={post.thumbnail || post.cover_image} />}
        <meta property="og:title" content={post.meta_title || post.title} />
        <meta property="og:description" content={post.meta_description || post.excerpt || ''} />
        <meta property="og:type" content="article" />
        <link rel="canonical" href={`https://getfeedio.com/blog/${post.slug}`} />
      </Helmet>

      <div className="page-content">
        <div className="container" style={{ maxWidth: '760px' }}>

          {/* Breadcrumb */}
          <div style={{ marginBottom: '24px' }}>
            <Link to="/blog" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-3)', fontSize: '14px' }}>
              <ArrowLeft size={14} /> Back to Blog
            </Link>
          </div>

          {/* Cover */}
          {post.cover_image && (
            <img src={post.cover_image} alt={post.title}
              style={{ width: '100%', height: 'clamp(200px,30vw,360px)', objectFit: 'cover', borderRadius: 'var(--radius-xl)', marginBottom: '32px' }} />
          )}

          {/* Meta */}
          <div style={{ marginBottom: '12px' }}>
            {post.category && (
              <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--brand)' }}>
                {post.category}
              </span>
            )}
          </div>

          <h1 style={{ fontSize: 'clamp(24px,4vw,40px)', fontWeight: 800, lineHeight: 1.15, marginBottom: '16px', letterSpacing: '-0.02em' }}>
            {post.title}
          </h1>

          {/* Author + meta row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px', fontSize: '13px', color: 'var(--text-3)', flexWrap: 'wrap' }}>
            {post.author_name && <span style={{ fontWeight: 500, color: 'var(--text-2)' }}>{post.author_name}</span>}
            {post.published_at && (
              <span>
                {new Date(post.published_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            )}
            {post.read_time && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={12} /> {post.read_time} min read
              </span>
            )}
            {post.views > 0 && <span>{post.views.toLocaleString()} views</span>}
          </div>

          {/* Divider */}
          <div style={{ height: '1px', background: 'var(--border)', marginBottom: '32px' }} />

          {/* Content */}
          <div
            className="blog-content"
            style={{
              fontSize: '16px', lineHeight: 1.8, color: 'var(--text-2)',
            }}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Tags */}
          {tags.length > 0 && (
            <div style={{ marginTop: '40px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <Tag size={14} style={{ color: 'var(--text-3)' }} />
              {tags.map((tag) => (
                <span key={tag} style={{
                  padding: '4px 12px', borderRadius: '20px',
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  fontSize: '12px', color: 'var(--text-2)',
                }}>
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Share */}
          <div style={{
            marginTop: '40px', padding: '24px',
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px',
          }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>Found this helpful?</div>
              <div style={{ fontSize: '13px', color: 'var(--text-3)' }}>Share it with your team</div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(window.location.href)}`}
                target="_blank" rel="noopener noreferrer"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px',
                  padding: '8px 14px', borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)', background: 'transparent',
                  color: 'var(--text)', fontSize: '13px', textDecoration: 'none',
                }}
              >
                <Twitter size={14} /> Tweet
              </a>
              <button
                onClick={handleCopyLink}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px',
                  padding: '8px 14px', borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)', background: 'transparent',
                  color: copied ? 'var(--success)' : 'var(--text)', fontSize: '13px', cursor: 'pointer',
                }}
              >
                <Link2 size={14} /> {copied ? 'Copied!' : 'Copy link'}
              </button>
            </div>
          </div>

          {/* Related posts */}
          {related.length > 0 && (
            <section style={{ marginTop: '56px', paddingBottom: '40px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '20px' }}>Related posts</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: '16px' }}>
                {related.map((r) => (
                  <Link key={r.slug} to={`/blog/${r.slug}`} style={{ textDecoration: 'none' }}>
                    <div style={{
                      background: 'var(--surface)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-lg)', padding: '18px',
                      transition: 'border-color 150ms ease',
                    }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--brand)'}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                    >
                      {r.category && (
                        <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--brand)', marginBottom: '8px' }}>{r.category}</div>
                      )}
                      <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.4 }}>{r.title}</div>
                      {r.read_time && (
                        <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={11} /> {r.read_time} min
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

        </div>
      </div>
    </>
  )
}
