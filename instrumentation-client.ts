import posthog from 'posthog-js';
import { isPostHogPage } from './lib/posthog-path';

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();

if (token && isPostHogPage(location.pathname)) {
  posthog.init(token, {
    api_host: '/ingest',
    ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST?.includes('eu.') ? 'https://eu.posthog.com' : 'https://us.posthog.com',
    defaults: '2026-08-30',
    capture_pageview: { path: true },
    capture_exceptions: true,
    capture_performance: { web_vitals_attribution: false, network_timing: false },
    // Forms and video controls already emit explicit conversion events.
    autocapture: false,
    disable_session_recording: false,
    enable_recording_console_log: false,
    session_recording: {
      maskAllInputs: true,
      // Also hide derived calculator results, animated field text and receipt links.
      blockSelector: 'form, [data-clarity-mask], .review-receipt, .outreach-root, .watch-root',
      recordHeaders: false,
      recordBody: false,
      // Replay metadata has its own URL pipeline, separate from before_send.
      maskCapturedNetworkRequestFn(request) {
        try {
          const url = new URL(request.name, location.origin);
          if (url.origin !== location.origin || !isPostHogPage(url.pathname)) return null;
          return { ...request, name: url.origin + url.pathname };
        } catch {
          return null;
        }
      },
    },
    capture_heatmaps: false,
    person_profiles: 'never',
    save_campaign_params: false,
    save_referrer: false,
    mask_personal_data_properties: true,
    before_send(event) {
      // A client-side transition can change the route after initialization.
      const props = event.properties;
      if (!isPostHogPage(location.pathname) || (props.$pathname && !isPostHogPage(props.$pathname))) return null;
      if (event.event === '$snapshot') return event;

      // The SDK derives session attributes separately from the current URL.
      // Keep route and referring domain, never raw URLs or advertising IDs.
      const entryPath = props.$session_entry_pathname;
      const domain = props.$session_entry_referring_domain;
      props.$current_url = location.origin + (props.$pathname || location.pathname);
      for (const key of Object.keys(props)) {
        if (key.startsWith('$session_entry_')) delete props[key];
        // Each buffered Web Vital also contains its own copy of the URL.
        if (key.startsWith('$web_vitals_') && key.endsWith('_event')) {
          const metric = props[key];
          if (!metric || typeof metric !== 'object') continue;
          metric.$current_url = props.$current_url;
          delete metric.navigationURL;
          delete metric.attribution;
        }
      }
      if (entryPath && isPostHogPage(entryPath)) {
        props.$session_entry_pathname = entryPath;
        props.$session_entry_url = location.origin + entryPath;
      }
      if (domain) {
        props.$referring_domain = domain;
        props.$session_entry_referring_domain = domain;
      }
      delete props.$referrer;
      delete props.ph_keyword;
      if (!isPostHogPage(props.$prev_pageview_pathname)) delete props.$prev_pageview_pathname;
      return event;
    },
  });
}
