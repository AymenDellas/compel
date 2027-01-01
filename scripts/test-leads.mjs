import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Module, { createRequire } from 'node:module';
import ts from 'typescript';

const filename = path.resolve('app/api/leads/route.ts');
const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;

const pageId = 'cc1e1034-80dd-49ce-a17d-5fe311077ec2';
function loadRoute(notion = false, storageError = null, receipt = { id: pageId }, formId = 'frm_test') {
  const originalKey = process.env.NOTION_API_KEY, originalDb = process.env.NOTION_DATABASE_ID;
  const originalFormId = process.env.COMPEL_ALERT_FORM_ID;
  const calls = [], pending = [];
  process.env.COMPEL_ALERT_FORM_ID = formId;
  if (notion) { process.env.NOTION_API_KEY = 'test-only'; process.env.NOTION_DATABASE_ID = 'test-db'; }
  else { delete process.env.NOTION_API_KEY; delete process.env.NOTION_DATABASE_ID; }
  const mod = new Module(filename);
  mod.filename = filename;
  mod.paths = Module._nodeModulePaths(path.dirname(filename));
  mod.require = id => id === '../../../lib/posthog-logger' ? {
    logToPostHog() {},
  } : id === 'next/server' ? {
    ...createRequire(filename)(id), after: callback => pending.push(callback),
  } : id === '@notionhq/client' ? { Client: class {
    pages = { create: async args => {
      calls.push(args);
      if (storageError) throw storageError;
      // Reject made-up columns exactly as the live lead database does.
      for (const key of Object.keys(args.properties)) {
        if (!['Name', 'Email', 'Source', 'Monthly Calls'].includes(key)) {
          throw new Error(key + ' is not a property that exists.');
        }
      }
      return receipt;
    } };
  } } : createRequire(filename)(id);
  mod._compile(compiled, filename);
  if (originalKey === undefined) delete process.env.NOTION_API_KEY; else process.env.NOTION_API_KEY = originalKey;
  if (originalDb === undefined) delete process.env.NOTION_DATABASE_ID; else process.env.NOTION_DATABASE_ID = originalDb;
  if (originalFormId === undefined) delete process.env.COMPEL_ALERT_FORM_ID; else process.env.COMPEL_ALERT_FORM_ID = originalFormId;
  return { submit: mod.exports.POST, post: (data, headers = {}) => mod.exports.POST(new Request('http://localhost/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(data) })), calls, pending };
}

function assertLink(record, expected) {
  assert.equal(record.properties.URL, undefined);
  const text = record.children.at(-1).paragraph.rich_text[1].text;
  assert.equal(text.content, expected);
  assert.equal(text.link.url, expected);
}

const review = { source: 'funnel-review', name: 'Example Coach', email: 'coach@example.com', url: 'https://example.com', offer: 'Executive coaching for founders', context: 'Referrals and LinkedIn; 4 enquiries last month.' };
const application = { source: 'case-study', email: 'sam@example.com', url: 'https://example.com/coaching' };
const vslEndpoint = 'https://getcompel.co/api/leads?form=application';

test('one private owner alert follows each saved application on either form', async t => {
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json({ ok: true }));
  const { submit, post, pending, calls } = loadRoute(true);
  assert.equal((await post({ ...application, _cc: 'untrusted@example.com', _subject: 'untrusted' })).status, 201);
  const tagged = await submit(new Request(vslEndpoint, {
    method: 'POST', headers: { 'x-compel-entry': '/application', 'x-compel-channel': 'linkedin_post_1' },
    body: JSON.stringify(application),
  }));
  assert.equal(tagged.status, 201);
  const native = await submit(new Request(vslEndpoint, {
    method: 'POST', headers: { referer: 'https://getcompel.co/application?utm_source=linkedin&utm_medium=paid_social&utm_content=post_2&secret=private' },
    body: new URLSearchParams(application),
  }));
  assert.equal(native.status, 303);
  assert.equal(calls.length, 3);
  assert.equal(pending.length, 3);
  assert.equal(send.mock.callCount(), 0);
  for (const done of pending) await done();
  assert.equal(send.mock.callCount(), 3);
  for (const [index, label] of ['Homepage', 'LinkedIn post 1', 'LinkedIn post 2'].entries()) {
    const [endpoint, options] = send.mock.calls[index].arguments;
    assert.equal(endpoint, 'https://shipmyform.com/f/frm_test');
    assert.equal(options.method, 'POST');
    assert.equal(options.redirect, 'error');
    assert.equal(options.headers.Referer, index ? 'https://getcompel.co/application' : 'https://getcompel.co/');
    const payload = JSON.parse(options.body);
    assert.equal(payload.source, label);
    assert.ok(payload._subject.includes(label));
    assert.equal(payload.record, 'https://app.notion.com/p/' + pageId.replaceAll('-', ''));
    assert.deepEqual(Object.keys(payload).sort(), ['_subject', 'message', 'record', 'source']);
    assert.doesNotMatch(JSON.stringify(options), /example\.com|untrusted|private|utm_|secret/);
  }
});

test('no owner email for reviews, invalid input, missing config or failed saves', async () => {
  const { post, pending } = loadRoute(true);
  await post(review);
  await post({ source: 'funnel-review', url: application.url });
  await post({ name: 'Sam', email: application.email, source: 'cta' });
  await post({ ...application, email: 'bad' });
  assert.equal(pending.length, 0);
  for (const route of [loadRoute(true, new Error('failed')), loadRoute(true, null, {})]) {
    assert.equal((await route.post(application)).status, 500);
    assert.equal(route.pending.length, 0);
  }
  for (const id of ['', '../other', 'https://example.com']) {
    const route = loadRoute(true, null, { id: pageId }, id);
    assert.equal((await route.post(application)).status, 201);
    assert.equal(route.pending.length, 0);
  }
});

test('a transient mail failure retries delivery without repeating the Notion write', async t => {
  let attempts = 0;
  t.mock.method(globalThis, 'fetch', async () => ++attempts === 1
    ? new Response('temporarily unavailable', { status: 503 }) : Response.json({ ok: true }));
  const { post, calls, pending } = loadRoute(true);
  const response = await post(application);
  assert.equal(response.status, 201);
  await pending[0]();
  assert.equal(attempts, 2);
  assert.equal(calls.length, 1);
  assert.deepEqual(await response.json(), { success: true });
});

test('a rejected notification preserves the receipt and keeps provider details out of logs', async t => {
  const log = t.mock.method(console, 'error', () => {});
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json({ ok: false, message: 'private' }));
  const { post, calls, pending } = loadRoute(true);
  const response = await post(application);
  await pending[0]();
  assert.equal(response.status, 201);
  assert.equal(calls.length, 1);
  assert.equal(send.mock.callCount(), 1);
  assert.equal(log.mock.callCount(), 1);
  assert.doesNotMatch(JSON.stringify(log.mock.calls[0].arguments), /example\.com|private|frm_test/);
});

test('VSL submissions use Contacts and distinguish the two posts without changing the reporting source', async () => {
  const { submit, calls } = loadRoute(true);
  for (const n of [1, 2]) {
    const result = await submit(new Request(vslEndpoint, {
      method: 'POST', body: JSON.stringify(application),
      headers: { 'content-type': 'application/json', 'x-compel-entry': '/application', 'x-compel-channel': 'linkedin_post_' + n },
    }));
    assert.equal(result.status, 201);
    assert.deepEqual(await result.json(), { success: true });
    const saved = calls.at(-1);
    assert.equal(saved.parent.database_id, 'test-db');
    assert.equal(saved.properties.Name.title[0].text.content, 'example.com · LinkedIn post ' + n);
    assert.equal(saved.properties.Source.rich_text[0].text.content, 'case-study');
    assert.equal(saved.properties.Email.email, application.email);
    assert.equal(saved.children[0].to_do.rich_text[0].text.content, 'Qualified enquiry · linkedin_post_' + n + ' · Unknown · /application');
    assertLink(saved, application.url);
  }
  assert.equal(calls.length, 2);
});

test('native VSL posts distinguish tagged same-site links and ignore unknown referrers', async () => {
  const { submit, calls } = loadRoute(true);
  const send = (referer, url = application.url) => submit(new Request(vslEndpoint, {
    method: 'POST', headers: { referer }, body: new URLSearchParams({ url, email: application.email }),
  }));
  const link = 'https://getcompel.co/application?utm_source=linkedin&utm_medium=paid_social&utm_content=post_2&other=private';
  const bad = await send(link, 'invalid');
  assert.equal(bad.status, 400);
  assert.match(await bad.text(), /href="\/application#application"/);
  assert.equal(calls.length, 0);
  const result = await send(link);
  assert.equal(result.status, 303);
  assert.equal(result.headers.get('location'), '/thank-you');
  assert.equal(calls[0].properties.Name.title[0].text.content, 'example.com · LinkedIn post 2');
  await submit(new Request('http://localhost:3000/api/leads?form=application', {
    method: 'POST', headers: { referer: link, host: 'getcompel.co', origin: 'https://getcompel.co' },
    body: new URLSearchParams(application),
  }));
  assert.equal(calls[1].properties.Name.title[0].text.content, 'example.com · LinkedIn post 2');
  for (const value of ['', 'invalid', link.replace('getcompel.co', 'other.example'), link.replace('post_2', 'private')]) {
    assert.equal((await send(value)).status, 303);
    assert.equal(calls.at(-1).properties.Name.title[0].text.content, 'example.com · VSL');
  }
  assert.doesNotMatch(JSON.stringify(calls), /private|utm_|other\.example/);
});

test('production cannot confirm a VSL lead without a configured destination', async () => {
  const mode = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = 'production';
    const { submit } = loadRoute();
    const result = await submit(new Request(vslEndpoint, { method: 'POST', body: JSON.stringify(application) }));
    assert.equal(result.status, 500);
    assert.equal((await result.json()).success, undefined);
  } finally {
    if (mode === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = mode;
  }
});

test('case study applications save only email, offer link and source in Notion', async () => {
  const { post, calls } = loadRoute(true);
  const response = await post({
    ...application, name: ' Sam ', email: ' sam@example.com ', url: ' example.com/coaching ',
    traffic: ' Referrals ', goal: ' Fewer missed calls. ', calls: '55', offer: 'Ignore this',
  });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(calls.length, 1);
  const { properties, children } = calls[0];
  assert.deepEqual(Object.keys(properties).sort(), ['Email', 'Name', 'Source']);
  assert.equal(properties.Name.title[0].text.content, 'example.com');
  assert.equal(properties.Email.email, application.email);
  assert.equal(children.length, 1);
  assert.equal(properties.Source.rich_text[0].text.content, application.source);
  assertLink(calls[0], application.url);
});

test('case study applications require no name or written answers', async () => {
  const { post, calls } = loadRoute(true);
  assert.equal((await post(application)).status, 201);
  assert.equal(calls[0].properties.Email.email, application.email);
  assertLink(calls[0], application.url);
  assert.equal(calls[0].children.length, 1);
});

test('invalid case study applications identify the field and never reach Notion', async () => {
  const { post, calls } = loadRoute(true);
  const invalid = {
    email: ['invalid', 'sam@site', 'sam @example.com', 'x'.repeat(250) + '@example.com'],
    url: ['javascript:alert(1)', 'ftp://example.com', 'https://sam@example.com', 'https://a..com', 'localhost', 'example.com/' + 'x'.repeat(1990)],
  };
  for (const [field, cases] of Object.entries(invalid)) {
    for (const value of [undefined, null, '   ', 10, ['wrong type'], ...cases]) {
      const response = await post({ ...application, [field]: value });
      assert.equal(response.status, 400);
      const body = await response.json();
      assert.equal(body.field, field);
      assert.ok(typeof body.error === 'string' && body.error.length > 0);
    }
  }
  assert.equal(calls.length, 0);
});

test('a storage failure does not expose internal errors or confirm an application', async () => {
  const failure = new Error('private database information');
  const { post } = loadRoute(true, failure);
  const response = await post(application);
  assert.equal(response.status, 500);
  const result = await response.json();
  assert.equal(result.success, undefined);
  assert.ok(result.error && !result.error.includes(failure.message));
});

test('website-only reviews are saved without inventing contact details', async () => {
  const { post, calls } = loadRoute(true);
  const response = await post({ source: 'funnel-review', url: 'example.com/coaching' });
  assert.equal(response.status, 201);
  assert.equal(calls.length, 1);
  assertLink(calls[0], 'https://example.com/coaching');
  assert.equal(calls[0].properties.Name.title[0].text.content, 'example.com');
  assert.equal(calls[0].properties.Email, undefined);
  assert.equal(calls[0].children.length, 1);
});

test('website-only reviews reject malformed and non-web addresses', async () => {
  const { post, calls } = loadRoute(true);
  for (const url of ['', 'not-a-website', 'javascript:alert(1)', 'https://a@example.com', 'ftp://example.com', null]) {
    assert.equal((await post({ source: 'funnel-review', url })).status, 400);
  }
  assert.equal(calls.length, 0);
});

test('a review reaches the existing Notion database with its full context', async () => {
  const { post, calls } = loadRoute(true);
  assert.equal((await post(review)).status, 201);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].parent.database_id, 'test-db');
  assertLink(calls[0], new URL(review.url).href);
  assert.equal(calls[0].properties.Source.rich_text[0].text.content, 'funnel-review');
  assert.equal(calls[0].children[0].paragraph.rich_text[1].text.content, review.offer);
  assert.equal(calls[0].children[1].paragraph.rich_text[1].text.content, review.context);
});

test('legacy lead payloads keep the existing fields and storage format', async () => {
  const { post, calls } = loadRoute(true);
  assert.equal((await post({ name: 'Example', email: 'coach@example.com', source: 'cta', url: 'https://example.com', calls: '12' })).status, 201);
  assert.equal(calls[0].properties['Monthly Calls'].number, 12);
  assert.equal(calls[0].children.length, 1);
});

test('incomplete reviews, invalid email and unsafe URLs never reach Notion', async () => {
  const { post, calls } = loadRoute(true);
  for (const input of [{ ...review, name: ' ' }, { ...review, email: 'invalid' }, { ...review, url: 'javascript:alert(1)' }, { ...review, offer: '' }, { ...review, context: 'x'.repeat(2001) }]) assert.equal((await post(input)).status, 400);
  assert.equal(calls.length, 0);
});

test('development saves review context and only approved case study fields in isolation', async () => {
  const originalDirectory = process.cwd(), originalMode = process.env.NODE_ENV;
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'compel-lead-test-'));
  try {
    process.chdir(directory); process.env.NODE_ENV = 'development';
    const { post } = loadRoute();
    assert.equal((await post(review)).status, 201);
    const response = await post({ ...application, calls: 15, extra: 'ignore', id: 'ignore' });
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { success: true });
    const saved = JSON.parse(fs.readFileSync(path.join(directory, 'data/leads.json'), 'utf8'));
    assert.equal(saved[0].offer, review.offer);
    assert.equal(saved[0].context, review.context);
    assert.deepEqual(saved[1], application);
  } finally {
    process.chdir(originalDirectory);
    if (originalMode === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = originalMode;
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('a valid public route permits a separate, initially unchecked qualification note', async () => {
  const { post, calls } = loadRoute(true);
  const headers = { 'x-compel-entry': '/learn/increase-coaching-discovery-calls', 'x-compel-channel': 'google', 'x-vercel-ip-country': 'GB' };
  assert.equal((await post(application, headers)).status, 201);
  const note = calls[0].children[0].to_do;
  assert.equal(note.checked, false);
  assert.equal(note.rich_text[0].text.content, 'Qualified enquiry · google · GB · /learn/increase-coaching-discovery-calls');
  for (const bad of [{ 'x-compel-entry': '/watch/secret' }, { 'x-compel-channel': 'pii@example.com' }, { 'x-compel-entry': '/learn?q=private' }]) {
    await post(application, { ...headers, ...bad });
    assert.equal(calls.at(-1).children.length, 1);
    assertLink(calls.at(-1), application.url);
  }
  await post({ source: 'funnel-review', url: 'example.com' }, { ...headers, 'x-vercel-ip-country': 'FR' });
  assert.match(calls.at(-1).children[0].to_do.rich_text[0].text.content, / · Other · /);
});

test('normalised offer links keep their path, query and fragment alongside attribution', async () => {
  const { post, calls } = loadRoute(true);
  const url = 'example.com/offer?plan=1&from=home#book';
  const result = await post({ ...application, url }, { 'x-compel-entry': '/', 'x-compel-channel': 'google' });
  assert.equal(result.status, 201);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].children[0].to_do.checked, false);
  assertLink(calls[0], 'https://' + url);
});

test('a storage response without an ID cannot display a receipt', async () => {
  const { post } = loadRoute(true, null, {});
  assert.equal((await post(application)).status, 500);
});

test('native form submission works before hydration and only redirects after saving', async () => {
  const send = (handler, values) => handler(new Request('https://getcompel.co/api/leads', {
    method: 'POST', body: new URLSearchParams(values),
  }));
  const { submit, calls } = loadRoute(true);
  const fields = { email: application.email, url: application.url };
  const bad = await send(submit, { ...fields, url: 'invalid' });
  assert.equal(bad.status, 400);
  assert.equal(calls.length, 0);
  const saved = await send(submit, fields);
  assert.equal(saved.status, 303);
  assert.equal(saved.headers.get('location'), '/thank-you');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].properties.Email.email, fields.email);
  assertLink(calls[0], fields.url);
  const failed = await send(loadRoute(true, new Error('private')).submit, fields);
  assert.equal(failed.status, 500);
  assert.equal(failed.headers.get('location'), null);
  assert.doesNotMatch(await failed.text(), /private|example.com/);
});
