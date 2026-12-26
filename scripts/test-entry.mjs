import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as linkedin from '../lib/linkedin.js';

const compiled = ts.transpileModule(fs.readFileSync('lib/search-entry.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
}).outputText;
const routes = JSON.parse(fs.readFileSync('lib/search-entry.json', 'utf8'));

function visitor(search, referrer = '') {
  const events = [], session = new Map();
  const api = {}, location = { origin: 'https://getcompel.co', pathname: '/tools/coaching-funnel-calculator', search };
  vm.runInNewContext(compiled, {
    exports: api,
    require(id) { if (id === './linkedin.js') return linkedin; assert.equal(id, './search-entry.json'); return routes; },
    performance: { timeOrigin: 42 }, URL, URLSearchParams,
    window: { gtag: (...args) => events.push(args) }, document: { referrer }, location,
    sessionStorage: { getItem: key => session.get(key), setItem: (key, val) => session.set(key, val) }
  });
  return { api, events, session, location };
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
  const { api, location, events, session } = visitor('?utm_source=linkedin&utm_medium=paid_social&utm_content=private-ad-id', 'https://www.linkedin.com/');
  location.pathname = '/application';
  api.trackPublicAction('case_study_video_start');
  api.trackPublicAction('case_study_video_complete');
  api.trackLead('application_start', 'case_study');
  api.trackLead('generate_lead', 'case_study');
  assert.equal(api.entryHeaders()['x-compel-entry'], '/application');
  assert.equal(api.entryHeaders()['x-compel-channel'], 'campaign');
  assert.equal(events.length, 4);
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
  const { api, location, events, session } = visitor('');
  location.pathname = '/watch/example';
  api.trackPublicAction('service_view');
  assert.equal(events.length, 0);
  assert.equal(session.size, 0);
});
