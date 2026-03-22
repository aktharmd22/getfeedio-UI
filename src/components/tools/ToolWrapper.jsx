import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import * as Icons from 'lucide-react'
import { ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { UsageMeter } from '@/components/ui/UsageMeter'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import BookmarkButton from '@/components/ui/BookmarkButton'
import NewBadge from '@/components/ui/NewBadge'
import RelatedTools from './RelatedTools'
import HowToUse from './HowToUse'
import SeoContent from './SeoContent'
import { TOOLS } from '@/lib/constants'
import useUsageStore from '@/store/usageStore'

export default function ToolWrapper({ slug, children, usageInfo }) {
  const tool = TOOLS.find((t) => t.slug === slug)
  const { todayCount, limit, tier } = useUsageStore()
  const navigate = useNavigate()

  if (!tool) return <div style={{ padding: '40px', color: 'var(--text-2)' }}>Tool not found.</div>

  const isLimitReached = tier !== 'pro' && limit > 0 && todayCount >= limit

  const IconComponent = Icons[tool.icon] || Icons.Wrench
  const canonicalUrl = `https://getfeedio.com/tools/${tool.slug}`

  // Structured data for Google
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    description: tool.seo.description,
    url: canonicalUrl,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  }

  return (
    <>
      <Helmet>
        <title>{tool.seo.title}</title>
        <meta name="description" content={tool.seo.description} />
        <meta name="keywords" content={tool.seo.keywords} />
        <meta property="og:title" content={tool.seo.title} />
        <meta property="og:description" content={tool.seo.description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary" />
        <link rel="canonical" href={canonicalUrl} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="page-content">
        <div className="container">
          {/* Breadcrumb */}
          <nav style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            fontSize: '13px', color: 'var(--text-3)', marginBottom: '24px',
            flexWrap: 'wrap',
          }}>
            <Link to="/" style={{ color: 'var(--text-3)', transition: 'color 150ms' }}
              onMouseEnter={(e) => e.target.style.color = 'var(--text-2)'}
              onMouseLeave={(e) => e.target.style.color = 'var(--text-3)'}
            >Home</Link>
            <ChevronRight size={12} />
            <Link to="/tools" style={{ color: 'var(--text-3)', transition: 'color 150ms' }}
              onMouseEnter={(e) => e.target.style.color = 'var(--text-2)'}
              onMouseLeave={(e) => e.target.style.color = 'var(--text-3)'}
            >Tools</Link>
            <ChevronRight size={12} />
            <span style={{ color: 'var(--text-2)' }}>{tool.name}</span>
          </nav>

          {/* Tool header */}
          <div style={{
            display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
            gap: '16px', marginBottom: '24px', flexWrap: 'wrap',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: 'var(--radius-lg)',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--brand)', flexShrink: 0,
              }}>
                <IconComponent size={24} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: 'clamp(20px, 3vw, 28px)', fontWeight: 700, lineHeight: 1.2 }}>
                    {tool.name}
                  </h1>
                  <Badge category={tool.category} />
                  <NewBadge addedAt={tool.addedAt} />
                </div>
                <p style={{ color: 'var(--text-2)', fontSize: '15px', marginTop: '4px' }}>
                  {tool.description}
                </p>
              </div>
            </div>

            {/* Usage meter + bookmark desktop */}
            <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookmarkButton slug={slug} />
              <UsageMeter todayCount={todayCount} limit={limit} tier={tier} />
            </div>
          </div>

          {/* Tool UI */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            padding: 'clamp(16px, 3vw, 28px)',
          }}>
            {children}
          </div>

          {/* Quota exceeded modal */}
          {isLimitReached && (
            <div style={{
              position: 'fixed', inset: 0, zIndex: 1000,
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(6px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '16px',
            }}>
              <div style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-xl)',
                padding: '40px 32px',
                maxWidth: '400px', width: '100%',
                textAlign: 'center',
                boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
              }}>
                <div style={{ fontSize: '40px', marginBottom: '16px' }}>
                  {tier === 'guest' ? '🔒' : '⚡'}
                </div>
                <div style={{ fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>
                  {tier === 'guest' ? `You've used all ${limit} free uses today` : "You've hit your daily limit"}
                </div>
                <div style={{ fontSize: '14px', color: 'var(--text-2)', marginBottom: '28px', lineHeight: 1.6 }}>
                  {tier === 'guest'
                    ? 'Sign in for free and get 20 uses per day.'
                    : 'Upgrade to Pro for unlimited access to all tools.'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {tier === 'guest' ? (
                    <button onClick={() => navigate('/login')} style={{
                      padding: '12px 24px', borderRadius: 'var(--radius)',
                      background: 'var(--brand)', color: '#fff',
                      border: 'none', fontWeight: 600, fontSize: '15px', cursor: 'pointer',
                    }}>Sign in — it's free</button>
                  ) : (
                    <button onClick={() => navigate('/pricing')} style={{
                      padding: '12px 24px', borderRadius: 'var(--radius)',
                      background: 'var(--brand)', color: '#fff',
                      border: 'none', fontWeight: 600, fontSize: '15px', cursor: 'pointer',
                    }}>Upgrade to Pro</button>
                  )}
                  <button onClick={() => navigate('/tools')} style={{
                    padding: '12px 24px', borderRadius: 'var(--radius)',
                    background: 'transparent', color: 'var(--text-2)',
                    border: '1px solid var(--border)', fontWeight: 500, fontSize: '14px', cursor: 'pointer',
                  }}>Browse Tools</button>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '20px' }}>
                  Resets at midnight
                </div>
              </div>
            </div>
          )}

          {tool.howToUse && <HowToUse steps={tool.howToUse} />}
          {tool.seoContent && <SeoContent content={tool.seoContent} />}

          {/* Related tools */}
          <RelatedTools currentSlug={slug} />
        </div>
      </div>
    </>
  )
}
