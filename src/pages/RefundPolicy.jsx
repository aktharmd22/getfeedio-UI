import React from 'react'
import { Helmet } from 'react-helmet-async'

export default function RefundPolicy() {
  return (
    <>
      <Helmet>
        <title>Refund & Cancellation Policy — GetFeedio Tools</title>
        <meta name="description" content="Refund and Cancellation Policy for GetFeedio Tools" />
      </Helmet>
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: 'calc(var(--header-h) + 48px) 24px 60px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '8px' }}>Refund & Cancellation Policy</h1>
        <p style={{ color: 'var(--text-3)', marginBottom: '40px' }}>Last updated: March 2026</p>

        <Section title="1. Subscription Cancellation">
          <p>You can cancel your GetFeedio Pro subscription at any time from your account dashboard. Upon cancellation:</p>
          <ul>
            <li>Your Pro access remains active until the end of the current billing period</li>
            <li>No further charges will be made after cancellation</li>
            <li>Your account will revert to the Free plan at the end of the period</li>
          </ul>
        </Section>

        <Section title="2. Refund Eligibility">
          <p>We offer refunds under the following conditions:</p>
          <ul>
            <li><strong>7-day refund window:</strong> If you are unsatisfied with your Pro subscription, you may request a full refund within 7 days of your initial purchase</li>
            <li><strong>Technical issues:</strong> If the Service was completely unavailable for an extended period due to our fault, a pro-rated refund may be issued</li>
            <li><strong>Duplicate charges:</strong> Any accidental duplicate payments will be fully refunded</li>
          </ul>
        </Section>

        <Section title="3. Non-Refundable Cases">
          <p>Refunds will not be issued for:</p>
          <ul>
            <li>Requests made after 7 days of purchase</li>
            <li>Renewal charges if the subscription was not cancelled before the renewal date</li>
            <li>Partial months of service</li>
            <li>Accounts suspended due to Terms of Service violations</li>
          </ul>
        </Section>

        <Section title="4. How to Request a Refund">
          <p>To request a refund, please contact us within 7 days of your purchase:</p>
          <ul>
            <li><strong>Email:</strong> support@getfeedio.com</li>
            <li>Include your registered email address and Razorpay payment ID</li>
            <li>Briefly describe the reason for your refund request</li>
          </ul>
          <p>We will process your request within 5–7 business days. Refunds will be credited back to your original payment method.</p>
        </Section>

        <Section title="5. Refund Processing Time">
          <ul>
            <li>Refunds are processed within 5–7 business days after approval</li>
            <li>The amount will reflect in your bank account within 7–10 business days depending on your bank</li>
          </ul>
        </Section>

        <Section title="6. Contact Us">
          <p>For refund requests or billing questions, reach us at:</p>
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
