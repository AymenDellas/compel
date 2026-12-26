# Compel search and enquiry measurement

## Public pages

- Use `/learn` to browse the 101 revised guides, [the discovery call study](/learn/discovery-call-length-and-cost) and [Compel’s own application case study](/learn/compel-application-redesign). The case study documents the implementation. It has no measured client outcome.
- Keep the original study observations in `public/research/discovery-calls-2026-12.csv`. Publish new checks with their own dates and preserve the original sample.
- The discovery call calculator covers visits through scheduled calls. The coaching funnel calculator continues through attendance and sales. Both link to relevant guides. The service page is `/coaching-funnels`.
- Add new canonical routes to the appropriate sitemap and to `lib/search-entry.json`. Use an updated date when the substance changes. Run `npm test`, `npm run build` and `npm run test:search` before release.

## Weekly review

Compare the US, Canada and UK separately. For each country, check Google Search Console impressions, clicks and average position by query and landing page over the last 28 complete days and the preceding 28. Watch for queries about finding coaching clients and booking more discovery calls. Inspect any new pages that remain undiscovered. A manual search is a dated snapshot. Keep it separate from Search Console.

Ask the same unbranded question in new ChatGPT, Claude and Gemini sessions. Record the exact prompt, date, market and whether web search was available. Distinguish a recommendation from a citation. If a service is inaccessible, mark the check unavailable. Never infer an answer from a different engine.

## Enquiries

A saved application and a website-only review are different requests. The browser sends the GA4 event `generate_lead` after a successful save. Treat the saved records as the source for enquiry counts. Referrer loss, browser storage settings and analytics blockers can create gaps.

The session remembers an allowed public landing path and channel for 30 minutes of inactivity. The server groups the request country as US, CA, GB, Other or Unknown. These are attribution hints. Never use them to verify a person’s location.

For a suitable enquiry, tick the **Qualified enquiry** box inside its Notion page after review. An unchecked box can mean the lead is still waiting for review. Older records and submissions with missing context count separately.

Run `node --env-file=.env.local scripts/search-enquiries.mjs` from the project on a machine with access to the lead database. It prints two complete seven-day UTC windows with aggregate counts. Treat a failed run as unavailable. Keep applicant details out of reports.

### LinkedIn case study applications

- [Post 1](https://getcompel.co/application?utm_source=linkedin&utm_medium=paid_social&utm_campaign=case_study&utm_content=post_1)
- [Post 2](https://getcompel.co/application?utm_source=linkedin&utm_medium=paid_social&utm_campaign=case_study&utm_content=post_2)

The form posts to `/api/leads?form=application`. Look in Notion Contacts for the offer domain followed by **LinkedIn post 1**, **LinkedIn post 2** or **VSL** for an unrecognized or missing tag. The email is in the Email column and the full offer link is in the page. Source stays `case-study`. The two tagged links appear as `linkedin_post_1` and `linkedin_post_2` in the weekly breakdown.

### Application email alerts

After Notion confirms a case study application from the homepage or the VSL, the server sends an alert to **aymen@getcompel.co** via ShipMyForm. Open the Notion record in the email to find the applicant’s address and offer link. The six characters at the end of the subject identify the record. Website reviews do not trigger alerts.

The Vercel production variable `COMPEL_ALERT_FORM_ID` holds only the form ID. Manage the recipient in ShipMyForm under **Compel case study applications**. The form accepts getcompel.co, sends immediately, and has submission storage disabled. The server supplies a fixed message, source label and Notion link. It never forwards the applicant’s contact information or offer URL to ShipMyForm.

If an alert is missing, check Notion Contacts first. Check the email connector, the monthly submission allowance and the Vercel logs for `Application saved`. The server retries a network or server failure once. A delivery failure does not cancel the saved application or ask the applicant to resubmit.

## Editorial follow-up

Prioritize pages with relevant impressions and few clicks. Verify legacy claims before using them as evidence. Compare the questions people ask with the first answer on the page. Add worked examples where the reader needs to make a decision. Publish client results only with permission and a documented baseline and time period. Record independent mentions only after publication.

## Primary references

- [Google: optimizing for generative AI in Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- [Google: structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- [OpenAI: web crawlers](https://developers.openai.com/api/docs/bots)
- [Bing: AI Performance](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c)
- [GA4: recommended events](https://developers.google.com/analytics/devguides/collection/ga4/reference/events)
