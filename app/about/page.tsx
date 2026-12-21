import type { Metadata } from 'next';
import Link from 'next/link';
import { programme } from '@/content/programme';
import Footer from '@/components/Footer';
import ArticleCTA from '@/components/ArticleCTA';

export const metadata: Metadata = {
  title: 'About Compel | Aymen Dellas and the coaching funnel studio',
  description: 'An independent conversion studio founded by Aymen Dellas. Thoughtful landing pages, booking journeys and follow-up for established coaching businesses.',
  alternates: { canonical: 'https://getcompel.co/about' },
  openGraph: { title: 'About the Studio | Compel', description: 'Thoughtful work between interest and conversation.', url: 'https://getcompel.co/about', images: [{ url: 'https://getcompel.co/opengraph-image' }] },
};

export default function AboutPage() {
  return <><main id="main-content" className="public-page"><div className="studio-wrap public-content"><header className="public-intro"><p className="small-label">Independent by design</p><h1>Compel manages the booking process for <em>coaches.</em></h1><p>When a client passes on your name, we help the person who opens your site decide whether to book a discovery call.</p></header><div className="public-prose"><h2>The space we work in</h2><p>You&apos;ve built your expertise, your offer and your professional relationships. People hear about you through referrals, LinkedIn, speaking and the work you already do.</p><p>We focus on what happens when that interest reaches your website: how the offer is explained, how someone finds the right service, how they enquire, and how they prepare for the conversation.</p><h2>Connected work, from page to follow-up</h2><p>A good page can make the offer clear. A considered booking process can make the next step feel manageable. Relevant follow-up can help people stay engaged. We design these parts together, around the way your coaching business works.</p><h2>Work directly with the person building it</h2><p>You work directly with <a href="https://www.linkedin.com/in/aymen-dellas-0a3134220/">Aymen Dellas</a>, who founded Compel. See the sample invitations for <Link href="/coaches/executive-coaching">executive coaches</Link> and <Link href="/coaches/business-coaching">business coaches</Link>.</p><p>{programme.summary} {programme.fee}</p><h2>Evidence before promises</h2><p>Read <Link href="/learn/compel-application-redesign">what we changed in our own application</Link> or check the sources in our <Link href="/learn/discovery-call-length-and-cost">study of discovery call invitations</Link>.</p><p>Our <Link href="/learn/executive-coaching-discovery-call-length">review of 22 coaching pages</Link> shows how we examine the details a visitor sees. To measure the effect of changes on your own site, we need your booking numbers. We agree on what counts as a qualified call before we start. You can <Link href={programme.termsPath}>read the case study terms</Link> before applying.</p></div><ArticleCTA /></div></main><Footer /></>;
}
