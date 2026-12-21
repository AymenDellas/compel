import { NextResponse } from 'next/server';

export async function GET() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://getcompel.co/</loc>
    <lastmod>2026-12-21</lastmod>
  </url>
  <url>
    <loc>https://getcompel.co/about</loc>
    <lastmod>2026-12-21</lastmod>
  </url>
  <url>
    <loc>https://getcompel.co/privacy</loc>
    <lastmod>2026-12-19</lastmod>
  </url>
  <url>
    <loc>https://getcompel.co/terms</loc>
    <lastmod>2026-12-21</lastmod>
  </url>
  <url>
    <loc>https://getcompel.co/learn</loc>
    <lastmod>2026-12-21</lastmod>
  </url>
  <url>
    <loc>https://getcompel.co/tools/coaching-funnel-calculator</loc>
    <lastmod>2026-12-21</lastmod>
  </url>
  <url>
    <loc>https://getcompel.co/coaching-funnels</loc>
    <lastmod>2026-12-21</lastmod>
  </url>
  <url>
    <loc>https://getcompel.co/tools/discovery-call-calculator</loc>
    <lastmod>2026-12-21</lastmod>
  </url>
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}
