import { after, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import searchEntries from "../../../lib/search-entry.json";
import { linkedInChannel } from "../../../lib/linkedin.js";
import { Client } from "@notionhq/client";
import { logToPostHog } from "../../../lib/posthog-logger";

const key = process.env.NOTION_API_KEY?.trim();
const databaseId = process.env.NOTION_DATABASE_ID?.trim();
const alertFormId = process.env.COMPEL_ALERT_FORM_ID?.trim();
// Never log applicant values, and don't replay a possibly completed write.
const notion = key ? new Client({ auth: key, logger: () => {}, timeoutMs: 12000, retry: false }) : null;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseWebsite(value: unknown) {
  if (typeof value !== 'string') return null;
  const input = value.trim();
  if (!input || input.length > 2000 || /[\s\\\u0000-\u001f\u007f]/.test(input)) return null;
  try {
    const website = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : 'https://' + input);
    const labels = website.hostname.split('.');
    if (!['https:', 'http:'].includes(website.protocol) || website.username || website.password || website.href.length > 2000) return null;
    if (labels.length < 2 || labels.some(label => !label || label.startsWith('-') || label.endsWith('-'))) return null;
    return website;
  } catch {
    return null;
  }
}

function fieldError(field: 'email' | 'url', error: string) {
  return NextResponse.json({ error, field }, { status: 400 });
}

function answer(label: string, value: string, asLink = false) {
  return {
    object: 'block' as const,
    paragraph: { rich_text: [
      { type: 'text' as const, text: { content: label } },
      { type: 'text' as const, text: { content: value, ...(asLink ? { link: { url: value } } : {}) } },
    ] },
  };
}

function saveError() {
  return NextResponse.json({ error: 'We couldn’t save your details. Please try again.' }, { status: 500 });
}

// The recipient is fixed in ShipMyForm. Only send a private Notion link and a
// server-selected label, never contact details, referrers or applicant URLs.
function queueApplicationAlert(pageId: string, source: string, fromVsl: boolean) {
  const id = pageId.replace(/-/g, '');
  if (!alertFormId || !/^frm_[a-zA-Z0-9_-]+$/.test(alertFormId) || !/^[a-f0-9]{32}$/i.test(id)) {
    if (process.env.VERCEL_ENV === 'production') console.error('Application alert configuration or record ID invalid');
    return;
  }

  const origin = 'https://getcompel.co';
  const body = JSON.stringify({
    _subject: `Compel | New application · ${source} · ${id.slice(-6)}`,
    message: 'A coach applied for the case study. Open their Notion record to review their offer and reply by email.',
    source,
    record: 'https://app.notion.com/p/' + id,
  });

  // Keep the response independent of mail delivery. Retry only the alert.
  after(async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch('https://shipmyform.com/f/' + alertFormId, {
          method: 'POST', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(8000),
          headers: {
            'Content-Type': 'application/json', Accept: 'application/json',
            Origin: origin, Referer: origin + (fromVsl ? '/application' : '/'),
          },
          body,
        });
        if (res.ok && (await res.json()).ok === true) return;
        if (res.status < 500) break;
      } catch {
        // Never log provider responses or request data.
      }
      if (attempt === 0) await new Promise(resolve => setTimeout(resolve, 1000));
    }
    console.error('Application saved but email delivery was not confirmed', id.slice(-6));
  });
}

function entryContext(request: Request, fromVsl: boolean) {
  const page = request.headers.get('x-compel-entry');
  const channel = request.headers.get('x-compel-channel');
  if (page && channel && searchEntries.paths.includes(page) && searchEntries.channels.includes(channel)) {
    return { page, channel };
  }
  if (!fromVsl) return;

  // Native form posts have no custom headers. Never save the referring URL.
  const referrer = request.headers.get('referer');
  if (referrer && URL.canParse(referrer)) {
    const url = new URL(referrer);
    // Next can use an internal hostname for request.url behind a proxy.
    const sameSite = url.origin === new URL(request.url).origin ||
      (url.origin === request.headers.get('origin') && url.host === request.headers.get('host'));
    if (sameSite && url.pathname === '/application') {
      return { page: url.pathname, channel: linkedInChannel(url.searchParams) || 'direct_or_unknown' };
    }
  }
  return { page: '/application', channel: 'direct_or_unknown' };
}

// A browser can submit the form before React has attached its handler.
export async function POST(request: Request) {
  const fromVsl = new URL(request.url).searchParams.get('form') === 'application';
  if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) {
    return saveLead(request, await request.json().catch(() => null), fromVsl);
  }

  const form = await request.formData().catch(() => null);
  const result = await saveLead(request, {
    source: 'case-study', email: form?.get('email'), url: form?.get('url'),
  }, fromVsl);
  if (result.status === 201) {
    return new Response(null, { status: 303, headers: { Location: '/thank-you' } });
  }
  const message = result.status === 400
    ? 'Enter a valid email address and a link to your coaching offer.'
    : 'We couldn’t confirm your application. Try again or email aymen@getcompel.co.';
  return new Response(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Check your application | Compel</title><main style="max-width:32em;margin:12vh auto;padding:1em;font:18px/1.6 system-ui">
    <p>${message}</p><a href="${fromVsl ? '/application' : '/'}#application">Return to the application</a></main></html>`, {
    status: result.status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function saveLead(request: Request, data: any, fromVsl: boolean) {
  try {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return NextResponse.json({ error: 'Please submit a valid form.' }, { status: 400 });
    }

    const isApplication = fromVsl || data.source === 'case-study';
    const entry = entryContext(request, fromVsl);
    const sourceLabel = entry?.channel === 'linkedin_post_1' ? 'LinkedIn post 1'
      : entry?.channel === 'linkedin_post_2' ? 'LinkedIn post 2' : fromVsl ? 'VSL' : 'Homepage';
    const isReview = !isApplication && data.source === 'funnel-review';
    const websiteOnlyReview = isReview && data.name === undefined && data.email === undefined && data.offer === undefined && data.context === undefined;
    let siteTitle = '';

    if (isApplication) {
      const email = typeof data.email === 'string' ? data.email.trim() : '';
      const website = parseWebsite(data.url);
      if (email.length > 254 || !emailRegex.test(email)) return fieldError('email', 'Enter a valid email address.');
      if (!website) return fieldError('url', 'Enter a link such as yourpractice.com/coaching.');
      siteTitle = website.hostname;
      if (fromVsl) siteTitle += ' · ' + sourceLabel;
      data = { source: 'case-study', email, url: website.href };
    } else if (websiteOnlyReview) {
      const website = parseWebsite(data.url);
      if (!website) return NextResponse.json({ error: 'Enter a website address such as yourpractice.com.' }, { status: 400 });
      data.url = website.href;
      siteTitle = website.hostname;
    } else if (isReview) {
      if (typeof data.name !== 'string' || !data.name.trim() || data.name.length > 150 || typeof data.email !== 'string' || data.email.length > 254) {
        return NextResponse.json({ error: 'Please provide your name and email.' }, { status: 400 });
      }
      const website = parseWebsite(data.url);
      if (!website) return fieldError('url', 'Please provide a valid website URL.');
      data.url = website.href;
      if (typeof data.offer !== 'string' || !data.offer.trim() || data.offer.length > 2000 || (data.context !== undefined && (typeof data.context !== 'string' || data.context.length > 2000))) {
        return NextResponse.json({ error: 'Please describe your coaching offer in up to 2,000 characters.' }, { status: 400 });
      }
    } else {
      if (data.url !== undefined) {
        const website = parseWebsite(data.url);
        if (!website) return fieldError('url', 'Please provide a valid website URL.');
        data.url = website.href;
      }
      if (data.source !== undefined && (typeof data.source !== 'string' || data.source.length > 100)) {
        return NextResponse.json({ error: 'Invalid source.' }, { status: 400 });
      }
    }

    if (!websiteOnlyReview && !isApplication && (typeof data.name !== 'string' || !data.name.trim() || data.name.length > 150)) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    if (!websiteOnlyReview && (typeof data.email !== 'string' || data.email.length > 254 || !emailRegex.test(data.email))) {
      return NextResponse.json({ error: "A valid email is required" }, { status: 400 });
    }

    // --- NOTION INTEGRATION ---
    if (notion && databaseId) {
      const properties: any = {
        "Name": { title: [{ text: { content: siteTitle || data.name } }] },
        "Source": { rich_text: [{ text: { content: data.source || "website" } }] },
      };

      if (!websiteOnlyReview) {
        properties["Email"] = { email: data.email };
      }
      if (data.calls) {
        properties["Monthly Calls"] = { number: parseInt(data.calls, 10) || 0 };
      }

      // Keep written answers in the page body so no new database columns are needed.
      const children = [];
      if ((isApplication || websiteOnlyReview) && entry) {
        const { page, channel } = entry;
        const region = request.headers.get('x-vercel-ip-country') || '';
        const country = ['US','GB','CA'].includes(region) ? region : /^[A-Z]{2}$/.test(region) ? 'Other' : 'Unknown';
        children.push({
          object: 'block' as const,
          to_do: {
            rich_text: [{ type: 'text' as const, text: { content: `Qualified enquiry · ${channel} · ${country} · ${page}` } }],
            checked: false,
          },
        });
      }
      if (isReview && !websiteOnlyReview) {
        children.push(answer('Coaching offer and clients: ', data.offer));
        if (data.context) children.push(answer('Existing interest and baseline: ', data.context));
      }

      // The live database has no URL property. Save the full path and query as
      // a clickable link in the same write, after the optional qualification box.
      if (data.url) children.push(answer(isApplication ? 'Coaching offer: ' : 'Website: ', data.url, true));

      const saved = await notion.pages.create({
        parent: { database_id: databaseId },
        properties,
        ...(children.length ? { children } : {}),
      });

      if (!saved?.id) return saveError();
      if (isApplication) {
        try {
          queueApplicationAlert(saved.id, sourceLabel, fromVsl);
        } catch {
          // A confirmed save must never invite a duplicate submission.
          console.error('Application saved but email could not be scheduled');
        }
      }
      logToPostHog('Lead saved to Notion', { lead_kind: isApplication ? 'application' : isReview ? 'funnel_review' : 'other' });
      return NextResponse.json({ success: true }, { status: 201 });
    }

    if (process.env.NODE_ENV === "production") {
      console.error("Notion API not configured or missing keys in production.");
      return saveError();
    }

    // --- FALLBACK: LOCAL JSON (Dev only) ---
    const lead = isApplication ? data : {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      ...data,
    };

    const dataDir = path.join(process.cwd(), "data");
    const filePath = path.join(dataDir, "leads.json");

    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    let leads = [];
    if (fs.existsSync(filePath)) {
      const fileContent = fs.readFileSync(filePath, "utf-8");
      leads = fileContent ? JSON.parse(fileContent) : [];
    }

    leads.push(lead);
    fs.writeFileSync(filePath, JSON.stringify(leads, null, 2), "utf-8");

    return NextResponse.json(websiteOnlyReview || isApplication ? { success: true } : { success: true, lead }, { status: 201 });

  } catch (error) {
    const code = error instanceof Error && 'code' in error && typeof error.code === 'string' &&
      /^[a-z_]+$/.test(error.code) ? error.code : 'unknown';
    console.error('Lead storage failed', code);
    logToPostHog('Lead storage failed', { error_code: code }, 'error');
    return saveError();
  }
}
