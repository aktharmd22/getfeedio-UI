import React, { useState, useMemo } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Check, ChevronRight, Copy, Download, FileText } from 'lucide-react'

const STEPS = ['Basic Info', 'Data Collection', 'Compliance', 'Preview & Download']

const DATA_COLLECTION_OPTIONS = [
  { key: 'collectsEmail', label: 'Collects email addresses from users' },
  { key: 'usesCookies', label: 'Uses cookies or similar tracking technologies' },
  { key: 'hasAccounts', label: 'Has user accounts / registration' },
  { key: 'processesPayments', label: 'Processes payments or financial data' },
  { key: 'usesAnalytics', label: 'Uses web analytics (Google Analytics, Mixpanel, etc.)' },
  { key: 'showsAds', label: 'Shows advertisements (Google Ads, etc.)' },
  { key: 'sharesData', label: 'Shares data with third parties' },
]

const COMPLIANCE_OPTIONS = [
  { key: 'gdpr', label: 'GDPR — European Union users', desc: 'General Data Protection Regulation' },
  { key: 'ccpa', label: 'CCPA — California, USA users', desc: 'California Consumer Privacy Act' },
  { key: 'coppa', label: 'COPPA — Children under 13', desc: "Children's Online Privacy Protection Act" },
]

function generatePolicy(basic, dataCollection, compliance) {
  const { siteName, contactEmail, siteUrl } = basic
  const name = siteName || '[Your Website/App Name]'
  const email = contactEmail || '[your@email.com]'
  const url = siteUrl || '[yourwebsite.com]'
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const sections = []

  sections.push(`PRIVACY POLICY
================================================================================
Last updated: ${date}

This Privacy Policy describes how ${name} ("we," "us," or "our") collects, uses, and shares information about you when you use our website at ${url} (the "Service").

By using the Service, you agree to the collection and use of information in accordance with this policy.
`)

  sections.push(`1. INFORMATION WE COLLECT
--------------------------------------------------------------------------------
We may collect information you provide directly to us, information we collect automatically when you use the Service, and information from third parties.`)

  if (dataCollection.hasAccounts) {
    sections.push(`Account Information: When you register for an account, we collect your name, email address, password, and any other information you provide during registration.`)
  }

  if (dataCollection.collectsEmail) {
    sections.push(`Email Address: We collect your email address when you subscribe to our newsletter, contact us, or register for our services. We use this information to send you service-related communications and, with your consent, marketing messages.`)
  }

  if (dataCollection.processesPayments) {
    sections.push(`Payment Information: When you make a purchase, we collect payment information such as your credit card number, billing address, and related information. We use industry-standard encryption and work with PCI-DSS compliant payment processors. We do not store complete credit card information on our servers.`)
  }

  sections.push(`Usage Data: We automatically collect certain information about your device and how you interact with the Service, including your IP address, browser type, operating system, referring URLs, pages viewed, and the dates/times of your visits.`)

  if (dataCollection.usesCookies) {
    sections.push(`2. COOKIES AND TRACKING TECHNOLOGIES
--------------------------------------------------------------------------------
We use cookies, web beacons, and similar tracking technologies to collect information about your use of the Service and to personalize your experience.

Types of cookies we use:
- Essential Cookies: Required for the Service to function properly
- Preference Cookies: Remember your settings and preferences
- Analytics Cookies: Help us understand how visitors interact with our Service
- Marketing Cookies: Used to deliver relevant advertisements

You can control cookies through your browser settings. However, disabling cookies may limit your ability to use certain features of the Service. For more information, please see our Cookie Policy.`)
  }

  if (dataCollection.usesAnalytics) {
    sections.push(`3. ANALYTICS
--------------------------------------------------------------------------------
We use third-party analytics services (such as Google Analytics) to collect and analyze information about your use of the Service. These services may use cookies and similar technologies to collect information about your interactions with the Service. The information collected is used to compile reports and improve the Service.

Google Analytics: To opt-out of Google Analytics tracking, you can install the Google Analytics Opt-out Browser Add-on available at https://tools.google.com/dlpage/gaoptout.`)
  }

  sections.push(`${dataCollection.usesAnalytics ? '4' : '3'}. HOW WE USE YOUR INFORMATION
--------------------------------------------------------------------------------
We use the information we collect to:
- Provide, maintain, and improve the Service
- Process transactions and send related information
- Send you technical notices and support messages
- Respond to your comments and questions
- Send you marketing communications (where permitted by law)
- Monitor and analyze usage patterns and trends
- Detect, prevent, and address technical issues and fraudulent activity
- Comply with legal obligations`)

  const nextSection = (dataCollection.usesAnalytics ? 5 : 4)

  if (dataCollection.sharesData) {
    sections.push(`${nextSection}. SHARING OF INFORMATION
--------------------------------------------------------------------------------
We may share your information with:

Service Providers: We share information with third-party vendors and service providers that perform services on our behalf, such as payment processing, data analysis, email delivery, hosting services, customer service, and marketing assistance.

Business Transfers: We may share or transfer your information in connection with a merger, acquisition, reorganization, or sale of all or a portion of our assets.

Legal Requirements: We may disclose your information if required to do so by law or in response to valid requests by public authorities (e.g., a court or a government agency).

With Your Consent: We may share your information for other purposes with your consent.

We do not sell your personal information to third parties.`)
  } else {
    sections.push(`${nextSection}. SHARING OF INFORMATION
--------------------------------------------------------------------------------
We do not sell, trade, or otherwise transfer your personal information to third parties except as described in this policy.

We may share information with trusted third-party service providers who assist us in operating our website and providing services, subject to confidentiality agreements. We may also disclose information when required by law.`)
  }

  if (dataCollection.showsAds) {
    sections.push(`ADVERTISING
--------------------------------------------------------------------------------
We may use third-party advertising companies to serve ads when you visit our Service. These companies may use information about your visits to this and other websites to provide advertisements about goods and services of interest to you. You may opt-out of personalized advertising by visiting the Digital Advertising Alliance opt-out page at https://optout.aboutads.info/.`)
  }

  sections.push(`DATA RETENTION
--------------------------------------------------------------------------------
We retain personal information for as long as necessary to fulfil the purposes for which it was collected, including for the purposes of satisfying any legal, accounting, or reporting requirements. When we no longer need your personal information, we will securely delete or anonymize it.

DATA SECURITY
--------------------------------------------------------------------------------
We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet or method of electronic storage is 100% secure, and we cannot guarantee absolute security.

YOUR RIGHTS
--------------------------------------------------------------------------------
Depending on your location, you may have certain rights regarding your personal information:
- Access: Request a copy of the personal information we hold about you
- Correction: Request that we correct inaccurate or incomplete information
- Deletion: Request that we delete your personal information
- Portability: Request that we transfer your information to another service
- Objection: Object to the processing of your personal information

To exercise any of these rights, please contact us at ${email}.`)

  if (compliance.gdpr) {
    sections.push(`GDPR — EUROPEAN USERS
--------------------------------------------------------------------------------
If you are located in the European Economic Area (EEA), you have certain rights under the General Data Protection Regulation (GDPR):

Legal Basis for Processing: We process your personal data under the following legal bases:
- Consent: Where you have given us clear consent
- Contract: Where processing is necessary to perform a contract with you
- Legitimate Interests: Where processing is in our legitimate interests and not overridden by your rights
- Legal Obligation: Where we must comply with a legal obligation

Data Protection Officer: For GDPR-related inquiries, contact us at ${email}.

International Transfers: If we transfer your data outside the EEA, we ensure appropriate safeguards are in place (e.g., Standard Contractual Clauses).

You have the right to lodge a complaint with your local supervisory authority if you believe we have not complied with applicable data protection laws.`)
  }

  if (compliance.ccpa) {
    sections.push(`CCPA — CALIFORNIA RESIDENTS
--------------------------------------------------------------------------------
If you are a California resident, the California Consumer Privacy Act (CCPA) grants you specific rights:

Right to Know: You have the right to request that we disclose the categories and specific pieces of personal information we have collected about you.

Right to Delete: You have the right to request deletion of your personal information, subject to certain exceptions.

Right to Opt-Out: You have the right to opt-out of the sale of your personal information. We do not sell personal information.

Right to Non-Discrimination: We will not discriminate against you for exercising any CCPA rights.

To submit a CCPA request, contact us at ${email} or visit ${url}/privacy-request. We will respond within 45 days.`)
  }

  if (compliance.coppa) {
    sections.push(`CHILDREN'S PRIVACY (COPPA)
--------------------------------------------------------------------------------
The Service is not directed to children under the age of 13. We do not knowingly collect personal information from children under 13. If you are a parent or guardian and believe that your child has provided us with personal information, please contact us at ${email}. If we discover that a child under 13 has provided us with personal information, we will promptly delete it.

If we need to rely on consent as a legal basis for processing your information and your country requires consent from a parent, we may require your parent's consent before we collect and use that information.`)
  }

  sections.push(`THIRD-PARTY LINKS
--------------------------------------------------------------------------------
The Service may contain links to third-party websites or services. We are not responsible for the privacy practices of those third parties, and this Privacy Policy does not apply to their sites. We encourage you to read the privacy policies of any third-party sites you visit.

CHANGES TO THIS PRIVACY POLICY
--------------------------------------------------------------------------------
We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date. We encourage you to review this Privacy Policy periodically.

CONTACT US
--------------------------------------------------------------------------------
If you have any questions about this Privacy Policy or our data practices, please contact us at:

${name}
Email: ${email}
Website: ${url}

================================================================================
This privacy policy was generated for informational purposes. Please consult a qualified legal professional to ensure your privacy policy meets all applicable legal requirements for your specific situation.`)

  return sections.join('\n\n')
}

export default function PrivacyPolicyGenerator() {
  const [step, setStep] = useState(0)
  const [basic, setBasic] = useState({ siteName: '', contactEmail: '', siteUrl: '' })
  const [dataCollection, setDataCollection] = useState({
    collectsEmail: false, usesCookies: false, hasAccounts: false,
    processesPayments: false, usesAnalytics: false, showsAds: false, sharesData: false,
  })
  const [compliance, setCompliance] = useState({ gdpr: false, ccpa: false, coppa: false })
  const [copied, setCopied] = useState(false)

  const policy = useMemo(() => generatePolicy(basic, dataCollection, compliance), [basic, dataCollection, compliance])

  const setBasicField = (k) => (e) => setBasic(b => ({ ...b, [k]: e.target.value }))
  const toggleData = (k) => setDataCollection(d => ({ ...d, [k]: !d[k] }))
  const toggleCompliance = (k) => setCompliance(c => ({ ...c, [k]: !c[k] }))

  const handleCopy = async () => {
    await navigator.clipboard.writeText(policy)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadTxt = () => {
    const blob = new Blob([policy], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'privacy-policy.txt'; a.click()
    URL.revokeObjectURL(url)
  }

  const handleDownloadHtml = () => {
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Privacy Policy - ${basic.siteName || 'Website'}</title>
<style>body{font-family:Georgia,serif;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.7;color:#222;}h1{font-size:2em;margin-bottom:0.25em;}pre{white-space:pre-wrap;font-family:inherit;}</style>
</head>
<body><pre>${policy.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre></body>
</html>`
    const blob = new Blob([htmlContent], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'privacy-policy.html'; a.click()
    URL.revokeObjectURL(url)
  }

  const inputStyle = {
    width: '100%', padding: '10px 12px', borderRadius: 'var(--radius)',
    border: '1px solid var(--border)', background: 'var(--surface-2)',
    color: 'var(--text)', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
  }
  const labelStyle = {
    fontSize: '12px', fontWeight: 600, color: 'var(--text-2)',
    display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px',
  }

  const CheckOption = ({ checked, onChange, label, desc }) => (
    <label style={{
      display: 'flex', alignItems: 'flex-start', gap: '12px',
      padding: '12px 14px', borderRadius: 'var(--radius)',
      border: `1px solid ${checked ? 'var(--brand)' : 'var(--border)'}`,
      background: checked ? 'var(--brand-dim)' : 'var(--surface-2)',
      cursor: 'pointer', transition: 'all 150ms ease',
    }}>
      <div style={{
        width: 18, height: 18, borderRadius: '4px', flexShrink: 0, marginTop: 1,
        border: `2px solid ${checked ? 'var(--brand)' : 'var(--border)'}`,
        background: checked ? 'var(--brand)' : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 150ms ease',
      }}>
        {checked && <Check size={11} color="#fff" strokeWidth={3} />}
      </div>
      <input type="checkbox" checked={checked} onChange={onChange} style={{ display: 'none' }} />
      <div>
        <div style={{ fontSize: '14px', color: 'var(--text)', fontWeight: 500 }}>{label}</div>
        {desc && <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' }}>{desc}</div>}
      </div>
    </label>
  )

  return (
    <ToolWrapper slug="privacy-policy-generator">
      <div style={{ maxWidth: '700px' }}>

        {/* Progress Bar */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            {STEPS.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: i < step ? 'pointer' : 'default' }}
                onClick={() => i < step && setStep(i)}>
                <div style={{
                  width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '12px', fontWeight: 700,
                  background: i < step ? 'var(--brand)' : i === step ? 'var(--brand)' : 'var(--surface-2)',
                  color: i <= step ? '#fff' : 'var(--text-3)',
                  border: `2px solid ${i <= step ? 'var(--brand)' : 'var(--border)'}`,
                  transition: 'all 200ms ease',
                }}>
                  {i < step ? <Check size={13} strokeWidth={3} /> : i + 1}
                </div>
                <span style={{
                  fontSize: '12px', fontWeight: i === step ? 700 : 500,
                  color: i === step ? 'var(--text)' : 'var(--text-3)',
                  display: 'none',
                }}>{s}</span>
              </div>
            ))}
          </div>
          <div style={{ height: 4, background: 'var(--surface-2)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{
              height: '100%', background: 'var(--brand)', borderRadius: 99,
              width: `${(step / (STEPS.length - 1)) * 100}%`, transition: 'width 300ms ease',
            }} />
          </div>
          <div style={{ marginTop: '8px', fontSize: '13px', fontWeight: 700, color: 'var(--text)' }}>
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </div>
        </div>

        {/* Step 1 */}
        {step === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Website / App Name</label>
              <input style={inputStyle} placeholder="My Awesome App" value={basic.siteName} onChange={setBasicField('siteName')} />
            </div>
            <div>
              <label style={labelStyle}>Contact Email</label>
              <input style={inputStyle} type="email" placeholder="privacy@myapp.com" value={basic.contactEmail} onChange={setBasicField('contactEmail')} />
            </div>
            <div>
              <label style={labelStyle}>Website URL</label>
              <input style={inputStyle} placeholder="https://myapp.com" value={basic.siteUrl} onChange={setBasicField('siteUrl')} />
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p style={{ fontSize: '14px', color: 'var(--text-2)', margin: '0 0 4px 0' }}>
              Select all that apply to your website or app:
            </p>
            {DATA_COLLECTION_OPTIONS.map(opt => (
              <CheckOption key={opt.key} checked={dataCollection[opt.key]} onChange={() => toggleData(opt.key)} label={opt.label} />
            ))}
          </div>
        )}

        {/* Step 3 */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p style={{ fontSize: '14px', color: 'var(--text-2)', margin: '0 0 4px 0' }}>
              Select applicable privacy regulations:
            </p>
            {COMPLIANCE_OPTIONS.map(opt => (
              <CheckOption key={opt.key} checked={compliance[opt.key]} onChange={() => toggleCompliance(opt.key)} label={opt.label} desc={opt.desc} />
            ))}
            <div style={{
              marginTop: '8px', padding: '12px 14px', borderRadius: 'var(--radius)',
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              fontSize: '13px', color: 'var(--text-3)', lineHeight: 1.6,
            }}>
              Note: This tool generates a template for informational purposes. Consult a qualified legal professional to ensure compliance with all applicable laws.
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button onClick={handleCopy} style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '9px 16px', borderRadius: 'var(--radius)', border: 'none',
                background: copied ? 'var(--brand-dim)' : 'var(--brand)', color: copied ? 'var(--brand)' : '#fff',
                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              }}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Copied!' : 'Copy text'}
              </button>
              <button onClick={handleDownloadTxt} style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '9px 16px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)',
                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              }}>
                <Download size={15} /> Download .txt
              </button>
              <button onClick={handleDownloadHtml} style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '9px 16px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)',
                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              }}>
                <FileText size={15} /> Download .html
              </button>
            </div>
            <textarea
              readOnly
              value={policy}
              style={{
                width: '100%', minHeight: '420px', padding: '14px', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)', background: 'var(--surface-2)',
                color: 'var(--text)', fontSize: '12.5px', lineHeight: 1.7,
                fontFamily: 'var(--font-mono, monospace)', resize: 'vertical', boxSizing: 'border-box', outline: 'none',
              }}
            />
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
          <button onClick={() => setStep(s => s - 1)} disabled={step === 0} style={{
            padding: '10px 20px', borderRadius: 'var(--radius)',
            border: '1px solid var(--border)', background: 'var(--surface-2)',
            color: step === 0 ? 'var(--text-3)' : 'var(--text)',
            fontSize: '14px', fontWeight: 600, cursor: step === 0 ? 'not-allowed' : 'pointer',
          }}>
            Back
          </button>
          {step < STEPS.length - 1 && (
            <button onClick={() => setStep(s => s + 1)} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '10px 20px', borderRadius: 'var(--radius)', border: 'none',
              background: 'var(--brand)', color: '#fff',
              fontSize: '14px', fontWeight: 600, cursor: 'pointer',
            }}>
              {step === STEPS.length - 2 ? 'Generate Policy' : 'Next'}
              <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </ToolWrapper>
  )
}
