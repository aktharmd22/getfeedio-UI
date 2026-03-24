import React from 'react'
import { Helmet } from 'react-helmet-async'

export default function TermsOfService() {
  return (
    <>
      <Helmet>
        <title>Terms of Service — GetFeedio Tools</title>
        <meta name="description" content="Terms of Service for GetFeedio Tools" />
      </Helmet>
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: 'calc(var(--header-h) + 48px) 24px 60px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '8px' }}>Terms of Service</h1>
        <p style={{ color: 'var(--text-3)', marginBottom: '40px' }}>Last updated: March 2026</p>

        <Section title="1. Acceptance of Terms">
          <p>By accessing or using GetFeedio Tools ("Service"), you agree to be bound by these Terms of Service. If you do not agree, please do not use our Service.</p>
        </Section>

        <Section title="2. Description of Service">
          <p>GetFeedio Tools provides a collection of free and premium online tools including text utilities, developer tools, calculators, and more. Some features require account registration or a paid subscription.</p>
        </Section>

        <Section title="3. User Accounts">
          <ul>
            <li>You must provide accurate information when creating an account</li>
            <li>You are responsible for maintaining the security of your account</li>
            <li>One account per person — multiple accounts are not permitted</li>
            <li>We reserve the right to suspend accounts that violate these terms</li>
          </ul>
        </Section>

        <Section title="4. Usage Limits">
          <ul>
            <li><strong>Guest users:</strong> 5 tool uses per day</li>
            <li><strong>Free users:</strong> 20 tool uses per day</li>
            <li><strong>Pro users:</strong> Unlimited tool uses</li>
          </ul>
          <p>Limits reset daily at midnight (IST). Automated, bot-based, or abusive usage is not permitted.</p>
        </Section>

        <Section title="5. Payments & Subscriptions">
          <ul>
            <li>Paid plans are billed monthly or yearly as selected at checkout</li>
            <li>Payments are processed securely by Razorpay</li>
            <li>Prices are listed in Indian Rupees (INR) and include applicable taxes</li>
            <li>Subscriptions auto-renew unless cancelled before the renewal date</li>
            <li>You can cancel your subscription at any time from your account settings</li>
          </ul>
        </Section>

        <Section title="6. Refund Policy">
          <p>Please refer to our <a href="/refund-policy" style={{ color: 'var(--brand)' }}>Refund Policy</a> for details on cancellations and refunds.</p>
        </Section>

        <Section title="7. Prohibited Use">
          <p>You agree not to:</p>
          <ul>
            <li>Use the Service for any unlawful or fraudulent purpose</li>
            <li>Attempt to reverse engineer or copy any part of the Service</li>
            <li>Use automated scripts or bots to access the Service</li>
            <li>Share your account with others to bypass usage limits</li>
            <li>Upload or transmit malicious content</li>
          </ul>
        </Section>

        <Section title="8. Intellectual Property">
          <p>All content, design, and code on GetFeedio Tools is owned by us. You may not reproduce or distribute any part of the Service without written permission.</p>
        </Section>

        <Section title="9. Disclaimer of Warranties">
          <p>The Service is provided "as is" without warranties of any kind. We do not guarantee uninterrupted, error-free access to the Service.</p>
        </Section>

        <Section title="10. Limitation of Liability">
          <p>To the maximum extent permitted by law, GetFeedio Tools shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Service.</p>
        </Section>

        <Section title="11. Changes to Terms">
          <p>We reserve the right to modify these Terms at any time. Continued use of the Service after changes constitutes acceptance of the new terms.</p>
        </Section>

        <Section title="12. Contact">
          <p><strong>Email:</strong> support@getfeedio.com</p>
          <p><strong>Website:</strong> https://getfeedio.com/contact</p>
        </Section>
      </div>
    </>
  )
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: '32px' }}>
      <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '12px', color: 'var(--text)' }}>{title}</h2>
      <div style={{ color: 'var(--text-2)', lineHeight: '1.75', fontSize: '15px' }}>
        {children}
      </div>
    </div>
  )
}
