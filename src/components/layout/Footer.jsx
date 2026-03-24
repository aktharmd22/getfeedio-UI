import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import useSettingsStore from '@/store/settingsStore'

export default function Footer() {
  const { logoUrl, siteName, siteTagline } = useSettingsStore()

  return (
    <footer style={{
      background: 'var(--surface-2)',
      borderTop: '1px solid var(--border)',
      marginTop: 'auto',
    }}>
      {/* Main footer body */}
      <div className="footer-grid" style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '48px 32px 36px',
      }}>
        {/* Brand col */}
        <div className="footer-brand">
          <FooterLogo url={logoUrl} name={siteName} />
          <p style={{
            fontSize: '14px', lineHeight: 1.65,
            color: 'var(--text-3)', marginTop: '12px', marginBottom: '20px',
            maxWidth: '240px',
          }}>
            {siteTagline || 'Free online tools for developers, students, and professionals.'}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-3)' }}>
            <span style={{
              width: '7px', height: '7px', borderRadius: '50%',
              background: '#22c55e', display: 'inline-block', flexShrink: 0,
            }} />
            All tools run 100% in your browser
          </div>
        </div>

        {/* Tools col */}
        <div>
          <ColHeading>Tools</ColHeading>
          <ColLinks>
            <FooterLink to="/tools/word-counter">Word Counter</FooterLink>
            <FooterLink to="/tools/json-formatter">JSON Formatter</FooterLink>
            <FooterLink to="/tools/qr-code-generator">QR Code Generator</FooterLink>
            <FooterLink to="/tools/currency-converter">Currency Converter</FooterLink>
            <FooterLink to="/tools/emi-calculator">EMI Calculator</FooterLink>
            <FooterLink to="/tools">All Tools →</FooterLink>
          </ColLinks>
        </div>

        {/* Categories col */}
        <div>
          <ColHeading>Categories</ColHeading>
          <ColLinks>
            <FooterLink to="/tools?cat=text">Text Tools</FooterLink>
            <FooterLink to="/tools?cat=developer">Developer Tools</FooterLink>
            <FooterLink to="/tools?cat=calculators">Calculators</FooterLink>
            <FooterLink to="/tools?cat=india">India Tools</FooterLink>
            <FooterLink to="/tools?cat=image">Image Tools</FooterLink>
            <FooterLink to="/tools?cat=api">Live Data</FooterLink>
          </ColLinks>
        </div>

        {/* Legal col */}
        <div>
          <ColHeading>Legal</ColHeading>
          <ColLinks>
            <FooterLink to="/privacy-policy">Privacy Policy</FooterLink>
            <FooterLink to="/terms-of-service">Terms of Service</FooterLink>
            <FooterLink to="/refund-policy">Refund Policy</FooterLink>
          </ColLinks>
        </div>

        {/* Company col */}
        <div>
          <ColHeading>Company</ColHeading>
          <ColLinks>
            <FooterLink to="/about">About Us</FooterLink>
            <FooterLink to="/blog">Blog</FooterLink>
            <FooterLink to="/pricing">Pricing</FooterLink>
            <FooterLink to="/contact">Contact</FooterLink>
            <FooterLink to="/login">Sign In</FooterLink>
          </ColLinks>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: '1px solid var(--border)', padding: '16px 32px', maxWidth: '1200px', margin: '0 auto' }}>
        <div className="footer-bottom">
          <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>
            © {new Date().getFullYear()} {siteName || 'GetFeedio Tools'}. All rights reserved.
          </span>
          <div className="footer-bottom-links">
            <FooterLink to="/privacy-policy" small>Privacy Policy</FooterLink>
            <FooterLink to="/terms-of-service" small>Terms</FooterLink>
            <FooterLink to="/refund-policy" small>Refund Policy</FooterLink>
            <FooterLink to="/contact" small>Contact</FooterLink>
          </div>
        </div>
      </div>
    </footer>
  )
}

function ColHeading({ children }) {
  return (
    <div style={{
      fontSize: '12px', fontWeight: 700,
      color: 'var(--text)', textTransform: 'uppercase',
      letterSpacing: '0.07em', marginBottom: '16px',
    }}>
      {children}
    </div>
  )
}

function ColLinks({ children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {children}
    </div>
  )
}

function FooterLogo({ url, name }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => { setFailed(false) }, [url])

  if (!url || failed) {
    return (
      <span style={{ fontWeight: 700, fontSize: '24px', color: 'var(--text)' }}>
        <span>Get</span><span style={{ color: 'var(--brand)' }}>Feedio</span>
      </span>
    )
  }
  return (
    <img
      key={url} src={url} alt={name || 'GetFeedio'}
      style={{ height: '42px', width: 'auto', display: 'block' }}
      onError={() => setFailed(true)}
    />
  )
}

function FooterLink({ to, children, small }) {
  return (
    <Link
      to={to}
      style={{
        color: 'var(--text-3)',
        fontSize: small ? '12px' : '14px',
        transition: 'color 150ms',
        display: 'inline-block',
      }}
      onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
      onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
    >
      {children}
    </Link>
  )
}
