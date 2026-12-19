# Compel public website

The homepage presents a managed coaching funnel and the free 60-day case study programme. Its content lives in `content/home.ts`. Preserve the full offer, including the agreement about publication and the limits on ongoing commitments.

## Visual direction

Use a white background, ink text, Geist, a restrained cobalt accent and softly textured blue and peach light. Let the headline occupy the clear centre of the hero. Size the first view to the available width and height. Keep the pinned note, calendar, appointment cards and envelope at the edges. The illustrations use HTML, CSS and original vector artwork. They are examples of coaching interactions. They do not claim client results.

The public header, journal, coaching pages, calculator, footer and review modal share the light palette in `app/studio.css`. Homepage styles live in `app/landing.css`. Private proposal, watch and outreach routes have their own themes.

Centre the problem heading and introduction. Align the five points to the left inside one compact, rounded panel. Use a fine coral dotted outline and let the soft red tint fade into white.

## Interaction

- The announcement leads to the offer. The primary hero action leads to the six-part system. The header and programme actions lead to the application.
- Use a brief, purposeful motion for each change of state. Keep reading and form input immediate. The skeleton belongs to the example preview. Respect reduced motion for movement and scrolling.
- Ask only for email and the offer link. Preserve both on retry. Show confirmation only after a successful save. Publication requires a separate agreement.
- Case study leads use the existing Notion database. Use the offer hostname as the record title. Other public pages retain the standalone funnel review form.

## Verification

Check desktop, tablet and small mobile widths. Check the navigation, all system previews, FAQs, validation, retries and receipt with simulated responses. Never submit a real lead for visual checks. Run `npm test` and `npm run build`.
