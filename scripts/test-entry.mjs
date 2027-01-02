import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as linkedin from '../lib/linkedin.js';

function compile(path) {
  return ts.transpileModule(fs.readFileSync(path, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
  }).outputText;
}
const compiled = compile('lib/search-entry.ts');
const routes = JSON.parse(fs.readFileSync('lib/search-entry.json', 'utf8'));

function visitor(search, referrer = '') {
  const events = [], captures = [], session = new Map();
  const posthog = { __loaded: true, capture: (...args) => captures.push(args) };
  const api = {}, location = { origin: 'https://getcompel.co', pathname: '/tools/coaching-funnel-calculator', search };
  vm.runInNewContext(compiled, {
    exports: api,
    require(id) {
      if (id === 'posthog-js') return posthog;
      if (id === './linkedin.js') return linkedin;
      assert.equal(id, './search-entry.json');
      return routes;
    },
    performance: { timeOrigin: 42 }, URL, URLSearchParams,
    window: { gtag: (...args) => events.push(args) }, document: { referrer }, location,
    sessionStorage: { getItem: key => session.get(key), setItem: (key, val) => session.set(key, val) }
  });
  return { api, events, session, location, captures, posthog };
}

test('only the two tagged LinkedIn links identify posts, even with session storage blocked', () => {
  for (const n of [1, 2]) {
    const { api, location, events, session } = visitor('?utm_source=linkedin&utm_medium=paid_social&utm_content=post_' + n + '&li_fat_id=private');
    location.pathname = '/application';
    api.trackLead('generate_lead', 'case_study');
    assert.equal(events[0][2].entry_channel, 'linkedin_post_' + n);
    assert.doesNotMatch(JSON.stringify([events, ...session.values()]), /private|li_fat_id/);
    session.get = () => { throw new Error('blocked'); };
    assert.equal(api.entryHeaders()['x-compel-channel'], 'linkedin_post_' + n);
  }
  for (const source of ['linkedin.fake', 'unknown']) {
    const { api, location } = visitor('?utm_source=' + source + '&utm_medium=paid_social&utm_content=post_1');
    location.pathname = '/application';
    assert.equal(api.entry().channel, 'campaign');
  }
});

test('paid LinkedIn applications retain the campaign and route without form values or ad identifiers', () => {
  const { api, location, events, session, captures } = visitor('?utm_source=linkedin&utm_medium=paid_social&utm_content=private-ad-id', 'https://www.linkedin.com/');
  location.pathname = '/application';
  api.trackPublicAction('case_study_video_start');
  api.trackPublicAction('case_study_video_complete');
  api.trackLead('application_start', 'case_study');
  api.trackLead('generate_lead', 'case_study');
  assert.equal(api.entryHeaders()['x-compel-entry'], '/application');
  assert.equal(api.entryHeaders()['x-compel-channel'], 'campaign');
  assert.equal(events.length, 4);
  assert.deepEqual(captures, events.map(([, name, data]) => [name, data]));
  assert.ok(events.every(([, , data]) => data.entry_page === '/application' && data.entry_channel === 'campaign'));
  assert.doesNotMatch(JSON.stringify([events, ...session.values()]), /private-ad-id|linkedin\.com/);
});

test('tagged ChatGPT visits survive an internal route change without retaining query text', () => {
  const { api, location, session, events } = visitor('?utm_source=chatgpt.com&q=example-private-value');
  api.trackPublicAction('tool_result');
  location.pathname = '/coaching-funnels';
  location.search = '';
  api.trackPublicAction('service_view');
  assert.equal(events.length, 2);
  assert.deepEqual(Object.keys(events[0][2]).sort(), ['entry_channel', 'entry_page', 'public_page']);
  assert.equal(events[1][2].entry_channel, 'chatgpt');
  assert.equal(events[1][2].entry_page, '/tools/coaching-funnel-calculator');
  assert.equal(events[1][2].public_page, '/coaching-funnels');
  assert.doesNotMatch(JSON.stringify([events, ...session.values()]), /example-private-value/);
  assert.equal(api.entryHeaders()['x-compel-channel'], 'chatgpt');
});

test('paid tags take precedence, other visits and private paths stay separate', () => {
  assert.equal(visitor('?utm_source=chatgpt.com&utm_medium=cpc').api.entry().channel, 'campaign');
  assert.equal(visitor('?utm_source=chatgpt.com.fake').api.entry().channel, 'direct_or_unknown');
  assert.equal(visitor('', 'https://chatgpt.com/').api.entry().channel, 'chatgpt');
  assert.equal(visitor('', 'https://www.google.com/').api.entry().channel, 'google');
  const { api, location, events, session, captures } = visitor('');
  location.pathname = '/watch/example';
  api.trackPublicAction('service_view');
  api.trackLead('application_start', 'case_study');
  assert.equal(captures.length, 0);
  assert.equal(events.length, 0);
  assert.equal(session.size, 0);
});

test('review events contain only attribution and form metadata, and failures stay isolated', () => {
  const { api, captures, events, posthog } = visitor('?email=private@example.com');
  api.trackLead('review_start', 'funnel_review', 'compact');
  assert.equal(captures[0][0], 'review_start');
  assert.deepEqual(Object.keys(captures[0][1]).sort(), ['entry_channel', 'entry_page', 'form_variant', 'lead_source', 'review_page']);
  assert.doesNotMatch(JSON.stringify(captures), /private/);
  posthog.capture = () => { throw new Error('unavailable'); };
  api.trackLead('generate_lead', 'funnel_review', 'compact');
  assert.equal(events[1][1], 'generate_lead');
});

test('PostHog starts only on public pages and strips raw URL data on navigation', () => {
  const paths = {};
  vm.runInNewContext(compile('lib/posthog-path.ts'), {
    exports: paths, require(id) { assert.equal(id, './search-entry.json'); return routes; },
  });
  const client = compile('instrumentation-client.ts');
  const location = { origin: 'https://getcompel.co', pathname: '/' };
  function init(pathname, token = 'test-token') {
    location.pathname = pathname;
    let config;
    vm.runInNewContext(client, {
      exports: {}, location, URL, process: { env: { NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: token } },
      require(id) {
        if (id === './lib/posthog-path') return paths;
        assert.equal(id, 'posthog-js');
        return { init(key, options) { assert.equal(key, 'test-token'); config = options; } };
      },
    });
    return config;
  }
  assert.equal(init('/', ''), undefined);
  const privatePaths = ['/watch/private', '/outreach', '/outreach/preview/private', '/proposals/private', '/unknown/private'];
  for (const path of privatePaths) assert.equal(init(path), undefined);
  const config = init('/application');
  assert.equal(config.disable_session_recording, false);
  assert.equal(config.enable_recording_console_log, false);
  assert.equal(config.capture_performance.network_timing, false);
  const replay = config.session_recording;
  assert.equal(replay.maskAllInputs, true);
  assert.equal(replay.recordHeaders, false);
  assert.equal(replay.recordBody, false);
  for (const selector of ['form', '[data-clarity-mask]', '.review-receipt', '.watch-root', '.outreach-root']) {
    assert.ok(replay.blockSelector.split(', ').includes(selector));
  }
  const cleanUrl = replay.maskCapturedNetworkRequestFn({ name: 'https://getcompel.co/application?email=private#name' });
  assert.equal(cleanUrl.name, 'https://getcompel.co/application');
  assert.equal(replay.maskCapturedNetworkRequestFn({ name: 'https://example.com/' }), null);
  assert.equal(replay.maskCapturedNetworkRequestFn({ name: '/api/leads' }), null);
  const snapshot = { event: '$snapshot', properties: { $snapshot_data: [] } };
  assert.equal(config.before_send(snapshot), snapshot);
  assert.deepEqual(Object.keys(snapshot.properties), ['$snapshot_data']);
  assert.equal(config.autocapture, false);
  const event = { event: '$pageview', properties: {
    $pathname: '/application', $current_url: 'https://getcompel.co/application?email=private',
    $referrer: 'https://example.com/private', ph_keyword: 'private',
    $session_entry_url: 'https://getcompel.co/?q=private', $session_entry_pathname: '/',
    $session_entry_utm_content: 'private', $session_entry_referring_domain: 'example.com',
    $session_entry_referrer: 'https://example.com/private', $prev_pageview_pathname: '/watch/private',
  } };
  const filtered = config.before_send(event);
  assert.doesNotMatch(JSON.stringify(filtered), /private/);
  assert.equal(filtered.properties.$current_url, 'https://getcompel.co/application');
  assert.equal(filtered.properties.$referring_domain, 'example.com');
  const vitals = config.before_send({ event: '$web_vitals', properties: {
    $web_vitals_LCP_event: {
      value: 123, $current_url: 'https://getcompel.co/application?q=private',
      navigationURL: 'https://getcompel.co/application?q=private', attribution: { url: '/private' },
    },
  } });
  assert.doesNotMatch(JSON.stringify(vitals), /private/);
  assert.equal(vitals.properties.$web_vitals_LCP_event.value, 123);
  for (const path of privatePaths) {
    location.pathname = path;
    assert.equal(replay.maskCapturedNetworkRequestFn({ name: path }), null);
    assert.equal(config.before_send(snapshot), null);
    assert.equal(config.before_send(event), null);
  }
});

test('PostHog proxy isolates site credentials while routing API and asset requests', () => {
  const proxy = {};
  vm.runInNewContext(compile('middleware.ts'), {
    exports: proxy, URL, Headers,
    process: { env: { NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: 'test-token' } },
    require(id) {
      assert.equal(id, 'next/server');
      return { NextResponse: { rewrite: (url, options) => ({ url, headers: options.request.headers }) } };
    },
  });
  const send = (path, authorization) => proxy.middleware({
    nextUrl: new URL('/ingest' + path, 'https://getcompel.co'),
    headers: new Headers({ cookie: 'session=private', referer: 'https://getcompel.co/?q=private', authorization }),
  });
  const api = send('/e/?v=1', 'Bearer private');
  assert.equal(api.url.href, 'https://us.i.posthog.com/e/?v=1');
  assert.doesNotMatch(JSON.stringify([...api.headers]), /private/);
  assert.equal(send('/i/v0/e/', 'Bearer test-token').headers.get('authorization'), 'Bearer test-token');
  for (const path of ['/static/array.js', '/array/test-token/config.js']) {
    assert.equal(send(path, '').url.href, 'https://us-assets.i.posthog.com' + path);
  }
});
