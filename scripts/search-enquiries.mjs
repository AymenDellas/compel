// Read-only totals. Run node --env-file=.env.local scripts/search-enquiries.mjs
import { Client, LogLevel } from '@notionhq/client';
import fs from 'node:fs';

const allowed = JSON.parse(fs.readFileSync(new URL('../lib/search-entry.json', import.meta.url), 'utf8'));
const today = new Date();
today.setUTCHours(0,0,0,0);
const daysBefore = days => new Date(today.getTime() - days * 86400000).toISOString();
const period = days => ({ from: daysBefore(days + 7), untilExclusive: daysBefore(days), applications: 0, reviews: 0, withoutContext: 0, breakdown: {} });

async function count() {
  const key = process.env.NOTION_API_KEY;
  const database_id = process.env.NOTION_DATABASE_ID;
  if (!key || !database_id) throw new Error('Unavailable');
  const client = new Client({ auth: key, logLevel: LogLevel.ERROR, logger: () => {}, timeoutMs: 12000, maxRetries: 1 });
  const db = await client.databases.retrieve({ database_id });
  const sources = db.data_sources;
  if (sources?.length !== 1) throw new Error('Ambiguous source');
  const weeks = [period(0), period(7)];
  let start_cursor;
  do {
    const batch = await client.dataSources.query({
      data_source_id: sources[0].id, filter_properties: ['Source'], start_cursor,
      filter: { and: [
        { timestamp: 'created_time', created_time: { on_or_after: weeks[1].from } },
        { timestamp: 'created_time', created_time: { before: weeks[0].untilExclusive } },
        { or: ['case-study','funnel-review'].map(equals => ({ property:'Source', rich_text: { equals } })) },
      ] },
    });
    for (const page of batch.results) {
      const kind = page.properties?.Source?.rich_text?.[0]?.plain_text;
      if (!['case-study','funnel-review'].includes(kind) || !page.created_time) throw new Error('Unexpected lead schema');
      const week = new Date(page.created_time) >= new Date(weeks[0].from) ? weeks[0] : weeks[1];
      const type = kind === 'case-study' ? 'applications' : 'reviews';
      week[type]++;
      const { results } = await client.blocks.children.list({ block_id:page.id, page_size:1 });
      const marker = results[0]?.to_do;
      const fields = marker?.rich_text?.[0]?.plain_text?.split(' · ') || [];
      const [label,channel,country,path] = fields;
      if (fields.length !== 4 || label !== 'Qualified enquiry' || !allowed.paths.includes(path)
          || !allowed.channels.includes(channel) || !['US','GB','CA','Other','Unknown'].includes(country)) {
        week.withoutContext++;
        continue;
      }
      const group = week.breakdown[[country,channel,path].join(' ')] ??= { applications:0, reviews:0, markedQualified:0 };
      group[type]++;
      if (marker.checked === true) group.markedQualified++;
    }
    start_cursor = batch.next_cursor ?? undefined;
  } while (start_cursor);
  console.log(JSON.stringify(weeks, null, 2));
}
count().catch(() => {
  console.error('Enquiry totals unavailable. Check Notion access and the Source field. No counts inferred.');
  process.exitCode = 1;
});
