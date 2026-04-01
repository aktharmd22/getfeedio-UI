import React, { useState, useEffect, useCallback } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { ExternalLink, Copy, Check, Star } from 'lucide-react'

// ── Font pairs data ───────────────────────────────────────────────────────────

const PAIRS = [
  // Modern
  { id: 1, heading: 'Inter', body: 'Inter', mood: 'Modern', useCase: 'SaaS dashboards, admin panels', sample: 'Clean precision, built for screens.' },
  { id: 2, heading: 'Plus Jakarta Sans', body: 'Nunito', mood: 'Modern', useCase: 'Tech startups, product landing pages', sample: 'A friendly balance of sharp and soft.' },
  { id: 3, heading: 'Space Grotesk', body: 'DM Sans', mood: 'Modern', useCase: 'Dev tools, B2B apps', sample: 'Geometric clarity meets readable comfort.' },
  { id: 4, heading: 'Outfit', body: 'Outfit', mood: 'Modern', useCase: 'Mobile apps, fintech', sample: 'Consistent, versatile, inherently modern.' },
  { id: 5, heading: 'Syne', body: 'Inter', mood: 'Modern', useCase: 'Portfolios, agencies', sample: 'Distinctive headings, grounded body text.' },
  { id: 6, heading: 'Manrope', body: 'Manrope', mood: 'Modern', useCase: 'SaaS, productivity tools', sample: 'Geometric but warm — screen-first design.' },
  { id: 7, heading: 'Lexend', body: 'Lexend', mood: 'Modern', useCase: 'Accessibility-focused apps, e-learning', sample: 'Designed to reduce visual stress for all.' },

  // Elegant
  { id: 8, heading: 'Playfair Display', body: 'Lato', mood: 'Elegant', useCase: 'Fashion, luxury brands, editorial', sample: 'Classic contrast — serif drama, sans calm.' },
  { id: 9, heading: 'Cormorant Garamond', body: 'Proza Libre', mood: 'Elegant', useCase: 'Weddings, boutique hotels, law firms', sample: 'Refined elegance for discerning readers.' },
  { id: 10, heading: 'Libre Baskerville', body: 'Source Sans 3', mood: 'Elegant', useCase: 'Publishing, journalism, blogs', sample: 'Timeless serif authority meets clarity.' },
  { id: 11, heading: 'Bodoni Moda', body: 'Jost', mood: 'Elegant', useCase: 'Luxury fashion, high-end retail', sample: 'High contrast modernity with quiet poise.' },
  { id: 12, heading: 'EB Garamond', body: 'Crimson Pro', mood: 'Elegant', useCase: 'Academic, literature, memoirs', sample: 'Centuries of typographic wisdom distilled.' },
  { id: 13, heading: 'Tenor Sans', body: 'Raleway', mood: 'Elegant', useCase: 'Beauty, skincare, wellness brands', sample: 'Graceful thin strokes, harmonious together.' },

  // Minimal
  { id: 14, heading: 'Work Sans', body: 'Work Sans', mood: 'Minimal', useCase: 'Corporate, consulting, B2B', sample: 'Clean, efficient, no visual noise.' },
  { id: 15, heading: 'IBM Plex Sans', body: 'IBM Plex Mono', mood: 'Minimal', useCase: 'Developer tools, technical docs', sample: 'Engineered typefaces for precise work.' },
  { id: 16, heading: 'Roboto', body: 'Roboto', mood: 'Minimal', useCase: 'Android apps, Google ecosystem products', sample: 'Neutral, friendly, universally readable.' },
  { id: 17, heading: 'Helvetica Neue', body: 'Open Sans', mood: 'Minimal', useCase: 'Brand identity, corporate sites', sample: 'The gold standard of minimal communication.' },
  { id: 18, heading: 'Montserrat', body: 'Source Serif 4', mood: 'Minimal', useCase: 'Marketing sites, portfolios', sample: 'Geometric sans meets timeless serif.' },
  { id: 19, heading: 'Urbanist', body: 'Urbanist', mood: 'Minimal', useCase: 'Design studios, clean portfolios', sample: 'Quietly confident — nothing wasted.' },
  { id: 20, heading: 'Albert Sans', body: 'Albert Sans', mood: 'Minimal', useCase: 'E-commerce, minimalist brands', sample: 'Effortless clarity across all weights.' },

  // Bold
  { id: 21, heading: 'Anton', body: 'Roboto', mood: 'Bold', useCase: 'Sports, news, high-energy campaigns', sample: 'Maximum impact, zero hesitation.' },
  { id: 22, heading: 'Oswald', body: 'Open Sans', mood: 'Bold', useCase: 'Fitness, events, landing pages', sample: 'Compressed power meets open readability.' },
  { id: 23, heading: 'Black Han Sans', body: 'Noto Sans', mood: 'Bold', useCase: 'Korean brands, pop culture, gaming', sample: 'Heavyweight authority, clear at any size.' },
  { id: 24, heading: 'Bebas Neue', body: 'Lato', mood: 'Bold', useCase: 'Posters, streetwear, lifestyle brands', sample: 'All caps confidence, none of the shout.' },
  { id: 25, heading: 'Fjalla One', body: 'Cantarell', mood: 'Bold', useCase: 'News sites, editorial, media', sample: 'Strong headlines that demand attention.' },
  { id: 26, heading: 'Righteous', body: 'Nunito Sans', mood: 'Bold', useCase: 'Music, entertainment, creative agencies', sample: 'Retro boldness with a modern edge.' },

  // Playful
  { id: 27, heading: 'Pacifico', body: 'Quicksand', mood: 'Playful', useCase: 'Food & beverage, kids products, cafes', sample: 'Warm, inviting — like a favourite hang-out.' },
  { id: 28, heading: 'Fredoka One', body: 'Nunito', mood: 'Playful', useCase: 'Children apps, games, education', sample: 'Rounded joy — friendly from first glance.' },
  { id: 29, heading: 'Baloo 2', body: 'Poppins', mood: 'Playful', useCase: 'Consumer apps, lifestyle, social platforms', sample: 'Bubbly charm with a structured partner.' },
  { id: 30, heading: 'Lobster', body: 'Cabin', mood: 'Playful', useCase: 'Restaurants, vintage brands, events', sample: 'Script flair paired with no-fuss body text.' },
  { id: 31, heading: 'Comfortaa', body: 'Jura', mood: 'Playful', useCase: 'Wellness apps, travel, community tools', sample: 'Soft and approachable — easy going.' },
  { id: 32, heading: 'Chewy', body: 'Source Sans 3', mood: 'Playful', useCase: 'Pet brands, snacks, fun consumer products', sample: 'Cheerful headline, dependable body.' },
  { id: 33, heading: 'Yeseva One', body: 'Josefin Sans', mood: 'Playful', useCase: 'Creative blogs, indie brands, crafts', sample: 'Flourish at the top, structure below.' },
]

const MOODS = ['All', 'Modern', 'Elegant', 'Minimal', 'Bold', 'Playful']

const MOOD_COLORS = {
  Modern:  { bg: 'rgba(99,102,241,0.12)',  text: '#818cf8' },
  Elegant: { bg: 'rgba(236,72,153,0.12)',  text: '#f472b6' },
  Minimal: { bg: 'rgba(100,116,139,0.15)', text: '#94a3b8' },
  Bold:    { bg: 'rgba(239,68,68,0.12)',   text: '#f87171' },
  Playful: { bg: 'rgba(234,179,8,0.15)',   text: '#facc15' },
}

// ── Font loader ───────────────────────────────────────────────────────────────

const loadedFonts = new Set()

function loadGoogleFont(family) {
  if (loadedFonts.has(family)) return
  loadedFonts.add(family)
  const encoded = encodeURIComponent(family)
  const link = document.createElement('link')
  link.rel  = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${encoded}:wght@400;600;700&display=swap`
  document.head.appendChild(link)
}

function useFonts(pairs) {
  useEffect(() => {
    const families = new Set()
    pairs.forEach(p => { families.add(p.heading); families.add(p.body) })
    families.forEach(f => loadGoogleFont(f))
  }, [pairs])
}

// ── CSS snippet ───────────────────────────────────────────────────────────────

function buildCSSSnippet(pair) {
  const hEnc = encodeURIComponent(pair.heading)
  const bEnc = encodeURIComponent(pair.body)
  const imports = pair.heading === pair.body
    ? `@import url('https://fonts.googleapis.com/css2?family=${hEnc}:wght@400;600;700&display=swap');`
    : `@import url('https://fonts.googleapis.com/css2?family=${hEnc}:wght@400;600;700&family=${bEnc}:wght@400;600&display=swap');`
  return `${imports}

/* Headings */
h1, h2, h3, h4, h5, h6 {
  font-family: '${pair.heading}', sans-serif;
  font-weight: 700;
}

/* Body text */
body, p {
  font-family: '${pair.body}', sans-serif;
  font-weight: 400;
}`
}

// ── Main component ────────────────────────────────────────────────────────────

export default function FontPairingTool() {
  const [previewText, setPreviewText] = useState('The quick brown fox jumps over the lazy dog.')
  const [mood, setMood] = useState('All')
  const [selected, setSelected] = useState(null)
  const [copiedId, setCopiedId] = useState(null)

  useFonts(PAIRS)

  const filtered = mood === 'All' ? PAIRS : PAIRS.filter(p => p.mood === mood)

  const copyCSS = useCallback((pair) => {
    navigator.clipboard.writeText(buildCSSSnippet(pair)).then(() => {
      setCopiedId(pair.id)
      setTimeout(() => setCopiedId(null), 2000)
    })
  }, [])

  return (
    <ToolWrapper slug="font-pairing">
      {/* ── Preview text input ── */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: '8px' }}>
          Preview Text
        </label>
        <input
          value={previewText}
          onChange={e => setPreviewText(e.target.value)}
          placeholder="Type your preview text…"
          style={{
            width: '100%', padding: '10px 14px', borderRadius: 'var(--radius)',
            border: '1px solid var(--border)', background: 'var(--surface-2)',
            color: 'var(--text)', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
          }}
        />
      </div>

      {/* ── Mood filter ── */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {MOODS.map(m => (
          <button key={m} onClick={() => setMood(m)} style={{
            padding: '6px 16px', borderRadius: '20px', cursor: 'pointer',
            border: `1px solid ${mood === m ? 'var(--brand)' : 'var(--border)'}`,
            background: mood === m ? 'var(--brand-dim)' : 'transparent',
            color: mood === m ? 'var(--brand)' : 'var(--text-2)',
            fontSize: '13px', fontWeight: 600, transition: 'all 150ms',
          }}>{m}</button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: '13px', color: 'var(--text-3)', alignSelf: 'center' }}>
          {filtered.length} pairs
        </span>
      </div>

      {/* ── Pairs grid ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '16px',
      }}>
        {filtered.map(pair => {
          const isSelected = selected === pair.id
          const moodColor = MOOD_COLORS[pair.mood] || MOOD_COLORS.Modern
          return (
            <div key={pair.id} style={{
              borderRadius: 'var(--radius-lg)',
              border: `1.5px solid ${isSelected ? 'var(--brand)' : 'var(--border)'}`,
              background: isSelected ? 'var(--brand-dim)' : 'var(--surface-2)',
              padding: '20px',
              display: 'flex', flexDirection: 'column', gap: '12px',
              transition: 'border-color 200ms, background 200ms',
            }}>
              {/* Heading preview */}
              <div>
                <div style={{
                  fontFamily: `'${pair.heading}', sans-serif`,
                  fontWeight: 700, fontSize: '26px', lineHeight: 1.15,
                  color: 'var(--text)', marginBottom: '8px',
                  wordBreak: 'break-word',
                }}>
                  {previewText || 'The quick brown fox'}
                </div>
                {/* Body preview */}
                <div style={{
                  fontFamily: `'${pair.body}', sans-serif`,
                  fontWeight: 400, fontSize: '14px', lineHeight: 1.65,
                  color: 'var(--text-2)',
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}>
                  {pair.sample} {previewText}
                </div>
              </div>

              {/* Font names */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {[{ label: 'Heading', font: pair.heading }, { label: 'Body', font: pair.body }].map(({ label, font }) => (
                  <a key={label} href={`https://fonts.google.com/specimen/${font.replace(/ /g, '+')}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '4px',
                      fontSize: '12px', color: 'var(--text-3)',
                      textDecoration: 'none',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--brand)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
                  >
                    <span style={{ fontWeight: 600 }}>{label}:</span>
                    <span>{font}</span>
                    <ExternalLink size={11} />
                  </a>
                ))}
              </div>

              {/* Mood tag + use case */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{
                  fontSize: '11px', fontWeight: 700, padding: '2px 9px',
                  borderRadius: '12px', background: moodColor.bg, color: moodColor.text,
                  textTransform: 'uppercase', letterSpacing: '0.06em',
                }}>{pair.mood}</span>
                <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{pair.useCase}</span>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '2px' }}>
                <button onClick={() => copyCSS(pair)} style={{
                  display: 'inline-flex', alignItems: 'center', gap: '5px',
                  padding: '7px 12px', borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)', background: 'var(--surface)',
                  color: 'var(--text-2)', fontSize: '12px', fontWeight: 600,
                  cursor: 'pointer', flex: 1, justifyContent: 'center',
                  transition: 'all 150ms',
                }}>
                  {copiedId === pair.id ? <Check size={13} /> : <Copy size={13} />}
                  {copiedId === pair.id ? 'Copied!' : 'Copy CSS'}
                </button>
                <button onClick={() => setSelected(isSelected ? null : pair.id)} style={{
                  display: 'inline-flex', alignItems: 'center', gap: '5px',
                  padding: '7px 12px', borderRadius: 'var(--radius)',
                  border: `1px solid ${isSelected ? 'var(--brand)' : 'var(--border)'}`,
                  background: isSelected ? 'var(--brand)' : 'transparent',
                  color: isSelected ? '#fff' : 'var(--text-2)',
                  fontSize: '12px', fontWeight: 600,
                  cursor: 'pointer', flex: 1, justifyContent: 'center',
                  transition: 'all 150ms',
                }}>
                  <Star size={13} fill={isSelected ? '#fff' : 'none'} />
                  {isSelected ? 'Selected' : 'Use this pair'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Selected pair CSS snippet ── */}
      {selected && (() => {
        const pair = PAIRS.find(p => p.id === selected)
        if (!pair) return null
        return (
          <div style={{
            marginTop: '28px', borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--brand)', background: 'var(--brand-dim)',
            padding: '20px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--brand)' }}>
                Selected: {pair.heading} + {pair.body}
              </span>
              <button onClick={() => copyCSS(pair)} style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                padding: '7px 14px', borderRadius: 'var(--radius)',
                border: '1px solid var(--brand)', background: 'var(--brand)',
                color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              }}>
                {copiedId === pair.id ? <Check size={14} /> : <Copy size={14} />}
                {copiedId === pair.id ? 'Copied!' : 'Copy CSS'}
              </button>
            </div>
            <pre style={{
              margin: 0, padding: '14px 16px',
              background: 'var(--surface-2)', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)',
              fontSize: '12px', lineHeight: 1.7, color: 'var(--text)',
              overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all',
            }}>
              {buildCSSSnippet(pair)}
            </pre>
          </div>
        )
      })()}
    </ToolWrapper>
  )
}
