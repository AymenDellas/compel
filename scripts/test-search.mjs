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
const pages = ['/', '/learn', '/about', '/privacy', '/terms', calculator, '/tools/discovery-call-calculator', '/coaching-funnels', ...services, ...guides];
const links = page => [...page.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)].map(m => m[1]);

test('the current case study is consistent across sales and guide pages', () => {
  for (const path of ['/', '/about', '/terms', '/coaching-funnels']) {
    const page = html(path).split('<body').at(-1).replace(/<script[\s\S]*?<\/script>/g, '');
    assert.match(page, /60 days (?:of management )?after launch/i, path);
    assert.match(page, /no service fee, success fee or share of sales/i, path);
  }
  for (const path of pages) {
    const markup = html(path);
    assert.doesNotMatch(markup, /\$0 upfront|pay on results|performance-based acquisition funnel|30-day measurement window/i, path);
    if (services.includes(path) || guides.includes(path)) {
      assert.ok(links(markup).includes('/coaching-funnels#case-study-terms'), path);
      assert.doesNotMatch(markup, /Review my site for free/);
    }
  }
  assert.match(html('/coaching-funnels'), /id="case-study-terms"/);
});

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

test('every public guide has a distinct summary, curated paths and a route to the current offer', () => {
  const manifest = JSON.parse(fs.readFileSync('lib/search-entry.json', 'utf8'));
  const titles = new Set(), descriptions = new Set();
  for (const page of pages.filter(p => !['/terms','/privacy'].includes(p))) assert.ok(manifest.paths.includes(page), page);
  for (const path of guides) {
    const page = html(path);
    const summary = page.match(/class="guide-summary">([^<]+)<\/p>/)?.[1];
    const title = page.match(/<title>(.+?)<\/title>/)?.[1];
    assert.ok(summary && title, path);
    assert.ok(!titles.has(title) && !descriptions.has(summary), path);
    titles.add(title);
    descriptions.add(summary);
    assert.ok(links(page).includes('/#application'), path);
    const next = links(page.split('Read next')[1]?.split('</section>')[0] || '');
    assert.equal(new Set(next).size, 3, path);
    for (const link of next) assert.ok(guides.includes(link) && link !== path, path + ' → ' + link);
  }
});

test('no internal public links lead to a missing page or private route', () => {
  for (const path of pages) {
    for (const href of links(html(path))) {
      const url = new URL(href, 'https://getcompel.co' + path);
      if (url.origin !== 'https://getcompel.co') continue;
      assert.ok(pages.includes(url.pathname) || fs.existsSync('public' + url.pathname), path + ' → ' + href);
      if (url.hash && pages.includes(url.pathname)) assert.ok(html(url.pathname).includes('id="' + url.hash.slice(1) + '"'), path + ' → ' + href);
    }
  }
});

test('the published dataset and study agree on observations and sources', () => {
  const report = html('/learn/discovery-call-length-and-cost');
  const csv = fs.readFileSync('public/research/discovery-calls-2026-12.csv','utf8').trim().split(/\r?\n/).slice(1);
  assert.equal(csv.length,11);
  assert.equal(csv.filter(row=>row.includes('min","yes"')).length,4);
  assert.equal(csv.filter(row=>row.includes('min","')).length,6);
  assert.equal(csv.filter(row=>row.includes('","yes","')).length,7);
  assert.equal(new Set(csv.map(row => row.split('","')[3])).size, 11);
  for(const row of csv) assert.ok(links(report).includes(row.split('","')[3]));
  assert.ok(report.includes('"@type":"Dataset"'));
  assert.ok(links(report).includes('/research/discovery-calls-2026-12.csv'));
});

test('the campaign page has its own application form and captioned video', () => {
  const page = html('/application').replace(/<script[\s\S]*?<\/script>/g, '');
  assert.match(page, /rel="canonical" href="https:\/\/getcompel\.co\/application"/);
  assert.equal((page.match(/\bid="application"/g) || []).length, 1);
  const form = page.match(/<form\b[^>]*\bid="application"[\s\S]*?<\/form>/)?.[0] || '';
  assert.match(form, /method="post"/);
  assert.match(form, /action="\/api\/leads\?form=application"/);
  assert.deepEqual([...form.matchAll(/<input\b[^>]*\bname="([^"]+)"/g)].map(m => m[1]), ['email', 'url']);
  assert.ok(links(page).includes('#application'));
  assert.ok(!links(page).includes('/#application'));
  assert.match(page, /<video\b[^>]*preload="none"/);
  assert.match(page, /<track\b[^>]*kind="captions"/);
  const assets = [...page.matchAll(/<(?:source|track)\b[^>]*\bsrc="([^"]+)"/g)].map(m => m[1]);
  assert.equal(assets.filter(file => file.endsWith('.mp4')).length, 2);
  for (const file of assets) assert.ok(fs.statSync('public' + file).size > 0, file);
  assert.doesNotMatch(fs.readFileSync('public/application/captions.vtt', 'utf8'), /auphonic/i);
});

test('every public Apply link targets the actual two-field homepage form', () => {
  const home = html('/');
  assert.equal((home.match(/\bid="application"/g) || []).length, 1);
  const tag = home.match(/<form\b[^>]*\bid="application"[^>]*>/)?.[0] || '';
  assert.match(tag, /\bmethod="post"/);
  assert.match(tag, /\baction="\/api\/leads"/);
  const form = home.match(/<form\b[^>]*\bid="application"[\s\S]*?<\/form>/)[0];
  assert.deepEqual([...form.matchAll(/<input\b[^>]*\bname="([^"]+)"/g)].map(m => m[1]), ['email','url']);
  for (const page of [...pages, '/thank-you']) {
    const link = html(page).match(/<a\b[^>]*class="nav-apply"[^>]*>/)?.[0];
    assert.ok(link, page);
    const target = new URL(links(link)[0], 'https://getcompel.co' + page);
    assert.equal(target.href, 'https://getcompel.co/#application', page);
  }
});
test('prominent research links expose each source dataset and the original denominators', () => {
  const duration = '/learn/executive-coaching-discovery-call-length';
  const price = '/learn/discovery-call-length-and-cost';
  for (const path of ['/', '/learn', '/coaching-funnels', '/tools/discovery-call-calculator']) {
    const main = html(path).split('<main')[1].split('</main>')[0];
    assert.ok(links(main).includes(duration) && links(main).includes(price), path);
  }
  const file = '/research/executive-discovery-calls-2026-12.csv';
  const report = html(duration);
  const rows = fs.readFileSync('public' + file, 'utf8').trim().split(/\r?\n/).slice(1);
  assert.equal(rows.length, 22);
  assert.equal(rows.filter(row => row.includes('","yes","')).length, 13);
  const urls = rows.map(row => row.split('","')[3]);
  assert.equal(new Set(urls).size, 22);
  for (const url of urls) assert.ok(links(report).includes(url), url);
  assert.ok(links(report).includes(file));
  assert.ok(report.includes('"contentUrl":"https://getcompel.co' + file + '"'));
  assert.ok(links(report).includes(price));
  assert.match(html(price), /<table class="study-counts"/);
});

test('relevant guides link to managed implementation in the actual article', () => {
  for (const slug of ['why-funnel-leaking', 'coaching-landing-page-examples', 'coaching-booking-page-best-practices',
    'qualify-coaching-prospects', 'coaching-call-follow-up', 'executive-coaching-lead-generation']) {
    const article = html('/learn/' + slug).split('<article')[1].split('</article>')[0];
    assert.ok(links(article).includes('/coaching-funnels'), slug);
  }
  for (const path of guides) {
    assert.doesNotMatch(html(path), />retainer vs performance(?: models)?<\/a>/i, path);
  }
});

test('articles keep editorial copy available for snippets and isolate only the recurring offer', () => {
  assert.ok(links(html('/')).includes('/coaching-funnels#case-study-terms'));
  for (const path of guides) {
    const page = html(path);
    assert.doesNotMatch(page.split('</article>')[0], /data-nosnippet/, path);
    assert.match(page, /<\/article>\s*<div data-nosnippet="">\s*<aside class="public-review">[\s\S]*?<\/aside>\s*<\/div>/, path);
    assert.match(page, /"date(?:Modified|Published)":"\d{4}-\d{2}-\d{2}"/, path);
  }
});
