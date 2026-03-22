export function trackToolUse(slug, category) {
  try { window.gtag?.('event', 'tool_used', { tool_slug: slug, tool_category: category }) } catch {}
}

export function trackLimitHit(tier, toolSlug) {
  try { window.gtag?.('event', 'limit_reached', { tier, tool_slug: toolSlug }) } catch {}
}

export function trackSignupStart(source) {
  try { window.gtag?.('event', 'signup_started', { source }) } catch {}
}

export function trackSignupComplete(method) {
  try { window.gtag?.('event', 'signup_complete', { method }) } catch {}
}

export function trackSearch(query, results) {
  try { window.gtag?.('event', 'search', { search_term: query, result_count: results }) } catch {}
}
