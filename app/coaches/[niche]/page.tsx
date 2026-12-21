import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getAllNiches, getNicheConfig } from '@/lib/niches';
import { programme } from '@/content/programme';
import ArticleCTA from '@/components/ArticleCTA';
import Footer from '@/components/Footer';

type Props = { params: Promise<{ niche: string }> };
export function generateStaticParams() { return getAllNiches().map(niche => ({ niche })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { niche } = await params;
  const config = getNicheConfig(niche);
  if (!config) return { title: 'Not Found' };
  return { title: config.title, description: config.description, alternates: { canonical: `https://getcompel.co/coaches/${niche}` }, openGraph: { title: config.title, description: config.description, url: `https://getcompel.co/coaches/${niche}`, images: [{ url: 'https://getcompel.co/opengraph-image' }] }, twitter: { card: 'summary_large_image', title: config.title, description: config.description, images: ['https://getcompel.co/opengraph-image'] } };
}

const examples: Record<string, {
  heading: string;
  routes: { title: string; copy: string; invitation: string }[];
  calendar: string;
  reminder: string;
}> = {
  'executive-coaching': {
    heading: 'One referral, two reasons to call',
    routes: [
      {
        title: 'I’m leading my former peers',
        copy: 'You have a performance review coming up with someone who used to sit next to you. Bring the part you’re unsure how to say.',
        invitation: 'Talk through my first review',
      },
      {
        title: 'I’m arranging coaching for a director',
        copy: 'Let’s agree on what a good first quarter would look like and what you’ll hear back as the sponsor.',
        invitation: 'Discuss support for a director',
      },
    ],
    calendar: 'For a director, we might ask which conversation is coming up. For HR, we’d ask what changed in the role. We put the length of the call beside its purpose so either person can decide before opening your diary.',
    reminder: 'For our call tomorrow, bring the opening sentence you’re considering for the review. You can leave names out.',
  },
  'business-coaching': {
    heading: 'Let the owner recognise the work',
    routes: [
      {
        title: 'A broad invitation',
        copy: 'Grow your business with one-to-one coaching. Let’s talk about your goals.',
        invitation: 'Book a call',
      },
      {
        title: 'An invitation built around a decision',
        copy: 'Your team writes every quote. You still approve each one. Bring the last quote that got stuck and we’ll look at what your team needed from you.',
        invitation: 'Talk through a handover',
      },
    ],
    calendar: 'If you work with owners who already have a team, say so before the calendar. We’d ask who handles the work today and leave the detailed handover for the call.',
    reminder: 'Think of the last quote that waited for your approval. We’ll start with the decision only you could make.',
  },
};

export default async function NichePage({ params }: Props) {
  const { niche } = await params;
  const config = getNicheConfig(niche);
  if (!config) notFound();
  const example = examples[niche];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: config.title.replace(' | Compel', ''),
    description: config.description,
    url: `https://getcompel.co/coaches/${niche}`,
    serviceType: 'Coaching website redesign and discovery call booking',
    provider: { '@id': 'https://getcompel.co/#organization', '@type': 'Organization', name: 'Compel' },
  };

  return (
    <>
      <main id="main-content" className="public-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <div className="studio-wrap public-content">
          <header className="public-intro service-intro">
            <p className="small-label">Compel · Case study programme</p>
            <h1>Website redesign for <em>{config.displayName.toLowerCase()}</em></h1>
            <p>{config.challenge}</p>
          </header>
          <Link className="studio-button studio-action" href="/#application">Apply for the case study</Link>
          <div className="public-prose">
            <h2>{example?.heading ?? 'What changes on your site'}</h2>
            <p>{config.approach}</p>
          </div>
          {example && (
            <figure className="service-example">
              <figcaption>Sample website copy · Fictional example</figcaption>
              <dl>
                {example.routes.map(route => (
                  <div key={route.title}>
                    <dt>{route.title}</dt>
                    <dd>{route.copy}</dd>
                    <dd>{route.invitation}</dd>
                  </div>
                ))}
              </dl>
            </figure>
          )}
          <div className="public-prose">
            {example && (
              <>
                <h2>What happens after the click</h2>
                <p>{example.calendar}</p>
                <p>We connect your calendar and write the email that follows. Here’s how that reminder could read.</p>
                <p>“{example.reminder}”</p>
                {niche === 'executive-coaching' && <>
                  <p>For a sponsor, the message changes. “Before we meet, think of one change you’d hope to see in the director’s first quarter. We’ll discuss how we’d agree on goals and what remains confidential.”</p>
                  <p>See <Link href="/learn/executive-coaching-discovery-call-length">what 22 coaching pages tell visitors about call length</Link> and <Link href="/learn/discovery-call-length-and-cost">how often cost and length appear together</Link> in a separate sample.</p>
                </>}
                {niche === 'business-coaching' && <p>After the call, record whether delegation was the right issue. If the owner still works alone, close the enquiry or agree on a time to revisit it after their first hire.</p>}
              </>
            )}
            <h2>When a rebuild fits</h2>
            <p>If people already visit your site, we can compare bookings before and after the changes. If you’re still building an audience, start by checking how many prospective clients actually reach your offer.</p>
            <p>See <Link href={programme.termsPath}>what Compel manages, what’s included at no charge and what happens after day 60</Link>.</p>
            <p><Link href="/tools/coaching-funnel-calculator">Calculate your current booking rates</Link> or read our <Link href={`/learn/${config.guideSlug}`}>{config.guideLabel.toLowerCase()}</Link>.</p>
          </div>
          <ArticleCTA />
        </div>
      </main>
      <Footer />
    </>
  );
}
