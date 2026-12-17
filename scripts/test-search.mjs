// Run after next build. Check rendered pages, without sending requests to production.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = '.next/server/app';
const html = path => fs.readFileSync(root + (path === '/' ? '/index' : path) + '.html', 'utf8');
const slugs = fs.readdirSync('content/articles').filter(f => f.endsWith('.md')).map(f => f.slice(0, -3));
const services = ['executive', 'business', 'career', 'performance', 'life'].map(name => '/coaches/' + name + '-coaching');
const guides = slugs.map(slug => '/learn/' + slug);
const calculator = '/tools/coaching-funnel-calculator';
const pages = ['/', '/learn', '/about', '/privacy', '/terms', calculator, ...services, ...guides];
const links = page => [...page.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)].map(m => m[1]);

test('the home page and journal expose real crawlable links', () => {
  const home = links(html('/'));
  for (const path of ['/learn', calculator, ...services.slice(0, 2)]) assert.ok(home.includes(path), path);
  const journal = new Set(links(html('/learn')));
  assert.ok(guides.length > 0);
  for (const path of guides) assert.ok(journal.has(path), path);
});

test('all public content has its own canonical URL and parseable structured data', () => {
  for (const path of pages) {
    const markup = html(path);
    const tags = markup.match(/<link\b[^>]*rel="canonical"[^>]*>/g) || [];
    assert.equal(tags.length, 1, path);
    const href = tags[0].match(/\bhref="([^"]+)"/)?.[1];
    assert.ok(href, path);
    // Both forms of an HTTPS origin resolve to the same root document.
    assert.equal(new URL(href).href, new URL(path, 'https://getcompel.co').href, path);
    const schema = [...markup.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]));
    if (guides.includes(path)) assert.ok(schema.some(s => s['@type'] === 'Article'), path);
    if (services.includes(path)) assert.ok(schema.some(s => s['@type'] === 'Service'), path);
    assert.doesNotMatch(markup, /<meta[^>]*name="robots"[^>]*content="[^"]*noindex/i, path);
  }
});

test('the research note has 22 distinct sources and links to the executive service', () => {
  const note = links(html('/learn/executive-coaching-discovery-call-length'));
  const domains = new Set(note.filter(href => href.startsWith('https://') && !href.includes('getcompel.co')).map(href => new URL(href).hostname));
  assert.equal(domains.size, 22);
  assert.ok(note.includes('/coaches/executive-coaching'));
});
