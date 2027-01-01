import posthog from 'posthog-js';
import options from './search-entry.json';
import { linkedInChannel } from './linkedin.js';

const key = 'compel.entry.v1';
const expiry = 30 * 60 * 1000;

function channel() {
  const params = new URLSearchParams(location.search);
  const post = location.pathname === '/application' && linkedInChannel(params);
  if (post) return post;
  if (params.has('gclid') || params.has('msclkid') || /^(paid|cpc|ppc)/i.test(params.get('utm_medium') || '')) return 'campaign';
  // ChatGPT can add this source even when the browser omits the referrer.
  if (params.get('utm_source')?.toLowerCase() === 'chatgpt.com') return 'chatgpt';
  const origin = document.referrer && new URL(document.referrer);
  if (!origin || origin.origin === location.origin) return 'direct_or_unknown';
  const host = origin.hostname.replace(/^www\./, '');
  if (['google.com','google.ca','google.co.uk'].includes(host)) return 'google';
  if (['chatgpt.com','chat.openai.com'].includes(host)) return 'chatgpt';
  if (host === 'gemini.google.com') return 'gemini';
  if (host === 'claude.ai') return 'claude';
  if (host === 'perplexity.ai') return 'perplexity';
  return host === 'bing.com' ? 'bing' : 'referral';
}

// Only persist a public route and a category. Discard search terms, referrer URLs and form values.
export function entry() {
  let current;
  try {
    if (!options.paths.includes(location.pathname)) return;
    const source = channel();
    current = { path: location.pathname, channel: source };
    const now = Date.now();
    const prior = JSON.parse(sessionStorage.getItem(key) || 'null');
    const reuse = prior && options.paths.includes(prior.path) && options.channels.includes(prior.channel)
      && now - prior.at < expiry && (source === 'direct_or_unknown' || performance.timeOrigin === prior.visit);
    const item = reuse ? { path: prior.path, channel: prior.channel } : current;
    sessionStorage.setItem(key, JSON.stringify({ ...item, at: now, visit: performance.timeOrigin }));
    return item;
  } catch {
    // The current page still supplies attribution when storage is blocked.
    return current;
  }
}

export function entryHeaders(): Record<string, string> {
  const item = entry();
  return item ? { 'x-compel-entry': item.path, 'x-compel-channel': item.channel } : {};
}

// Mirror the existing analytics events to PostHog. Never sends form values.
export function capturePostHog(event: string, properties: Record<string, unknown>) {
  posthog.capture(event, properties);
}

export function trackLead(event: 'application_start' | 'review_start' | 'generate_lead', source: 'case_study' | 'funnel_review') {
  try {
    const context = entry();
    capturePostHog(event, {
      lead_source: source,
      entry_page: context?.path,
      entry_channel: context?.channel,
      ...(source === 'funnel_review' ? { review_page: location.pathname } : {}),
    });
    window.gtag?.('event', event, {
      lead_source: source,
      entry_page: context?.path,
      entry_channel: context?.channel,
      ...(source === 'funnel_review' ? { review_page: location.pathname } : {}),
    });
  } catch {
    // The form and its receipt work independently of Analytics.
  }
}
export function trackPublicAction(event: 'tool_result' | 'service_view' | 'case_study_video_start' | 'case_study_video_complete') {
  try {
    const context = entry();
    if (!context) return;
    capturePostHog(event, {
      public_page: location.pathname,
      entry_page: context.path,
      entry_channel: context.channel,
    });
    window.gtag?.('event', event, {
      public_page: location.pathname,
      entry_page: context.path,
      entry_channel: context.channel,
    });
  } catch {
    // Calculation, navigation and application submission must still work.
  }
}
