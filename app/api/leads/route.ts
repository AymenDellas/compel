import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import searchEntries from "../../../lib/search-entry.json";
import { Client } from "@notionhq/client";

// Initialize Notion client (will be undefined if keys are missing)
const notion = process.env.NOTION_API_KEY ? new Client({ auth: process.env.NOTION_API_KEY }) : null;
const databaseId = process.env.NOTION_DATABASE_ID;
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

function answer(label: string, value: string) {
  return {
    object: 'block' as const,
    paragraph: { rich_text: [
      { type: 'text' as const, text: { content: label } },
      { type: 'text' as const, text: { content: value } },
    ] },
  };
}

function saveError() {
  return NextResponse.json({ error: 'We couldn’t save your details. Please try again.' }, { status: 500 });
}

export async function POST(request: Request) {
  try {
    let data = await request.json().catch(() => null);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return NextResponse.json({ error: 'Please submit a valid form.' }, { status: 400 });
    }

    const isApplication = data.source === 'case-study';
    const isReview = data.source === 'funnel-review';
    const websiteOnlyReview = isReview && data.name === undefined && data.email === undefined && data.offer === undefined && data.context === undefined;
    let siteTitle = '';

    if (isApplication) {
      const email = typeof data.email === 'string' ? data.email.trim() : '';
      const website = parseWebsite(data.url);
      if (email.length > 254 || !emailRegex.test(email)) return fieldError('email', 'Enter a valid email address.');
      if (!website) return fieldError('url', 'Enter a link such as yourpractice.com/coaching.');
      siteTitle = website.hostname;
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
      try {
        const website = new URL(data.url);
        if (!['https:', 'http:'].includes(website.protocol) || data.url.length > 2000) throw new Error('Invalid website');
      } catch {
        return NextResponse.json({ error: 'Please provide a valid website URL.' }, { status: 400 });
      }
      if (typeof data.offer !== 'string' || !data.offer.trim() || data.offer.length > 2000 || (data.context !== undefined && (typeof data.context !== 'string' || data.context.length > 2000))) {
        return NextResponse.json({ error: 'Please describe your coaching offer in up to 2,000 characters.' }, { status: 400 });
      }
    }
    
    if (!websiteOnlyReview && !isApplication && !data.name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    if (!websiteOnlyReview && (!data.email || !emailRegex.test(data.email))) {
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
      if (data.url) {
        properties["URL"] = { url: data.url };
      }
      if (data.calls) {
        properties["Monthly Calls"] = { number: parseInt(data.calls, 10) || 0 };
      }

      // Keep written answers in the page body so no new database columns are needed.
      const children = [];
      const page = request.headers.get('x-compel-entry');
      const channel = request.headers.get('x-compel-channel');
      if ((isApplication || websiteOnlyReview) && page && channel
          && searchEntries.paths.includes(page) && searchEntries.channels.includes(channel)) {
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

      await notion.pages.create({
        parent: { database_id: databaseId },
        properties,
        ...(children.length ? { children } : {}),
      });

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
    console.error("Error saving lead:", error instanceof Error ? error.name : 'Unknown error');
    return saveError();
  }
}
