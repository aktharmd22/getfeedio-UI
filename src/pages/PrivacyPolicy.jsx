import React from 'react'
import { Helmet } from 'react-helmet-async'

export default function PrivacyPolicy() {
  return (
    <>
      <Helmet>
        <title>Privacy Policy — GetFeedio Tools</title>
        <meta name="description" content="Privacy Policy for GetFeedio Tools" />
      </Helmet>
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: 'calc(var(--header-h) + 48px) 24px 60px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '8px' }}>Privacy Policy</h1>
        <p style={{ color: 'var(--text-3)', marginBottom: '40px' }}>Last updated: March 2026</p>

        <Section title="1. Information We Collect">
          <p>We collect the following information when you use GetFeedio Tools:</p>
          <ul>
            <li><strong>Account information:</strong> Name, email address, and profile picture when you sign in with Google or create an account.</li>
            <li><strong>Usage data:</strong> Which tools you use and how many times per day, to enforce fair usage limits.</li>
            <li><strong>Payment information:</strong> If you subscribe to a paid plan, payments are processed by Razorpay. We do not store your card or payment details.</li>
            <li><strong>Device data:</strong> Browser type, IP address, and general location for analytics and security.</li>
          </ul>
        </Section>

        <Section title="2. How We Use Your Information">
          <ul>
            <li>To provide and improve our tools and services</li>
            <li>To enforce daily usage limits based on your plan</li>
            <li>To process payments and manage your subscription</li>
            <li>To send important account and service notifications</li>
            <li>To prevent abuse and ensure platform security</li>
          </ul>
        </Section>

        <Section title="3. Data Sharing">
          <p>We do not sell your personal data. We share data only with:</p>
          <ul>
            <li><strong>Razorpay:</strong> For payment processing (governed by Razorpay's Privacy Policy)</li>
            <li><strong>Google:</strong> For authentication via Google Sign-In</li>
            <li><strong>Hosting providers:</strong> For infrastructure and service delivery</li>
          </ul>
        </Section>

        <Section title="4. Data Retention">
          <p>We retain your account data for as long as your account is active. You may request deletion of your account and data at any time by contacting us.</p>
        </Section>

        <Section title="5. Cookies">
          <p>We use cookies and local storage to maintain your login session and preferences. No third-party advertising cookies are used.</p>
        </Section>

        <Section title="6. Your Rights">
          <p>You have the right to:</p>
          <ul>
            <li>Access the personal data we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your account and data</li>
            <li>Withdraw consent at any time</li>
          </ul>
        </Section>

        <Section title="7. Security">
          <p>We use industry-standard security measures including HTTPS encryption, secure token-based authentication, and regular security audits to protect your data.</p>
        </Section>

        <Section title="8. Contact Us">
          <p>For any privacy-related questions or requests, contact us at:</p>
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
