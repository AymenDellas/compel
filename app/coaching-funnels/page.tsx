import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { programme } from '@/content/programme';
import Footer from '@/components/Footer';

const title = 'Done-for-you sales funnels for independent coaches | Compel';
const description = 'Compel builds coaching pages, calendars and follow-up emails. Our case study includes a free rebuild and 60 days of management after launch for selected coaches.';
const url = 'https://getcompel.co/coaching-funnels';
const images = ['https://getcompel.co/opengraph-image'];
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, images }, twitter: { card: 'summary_large_image', title, description, images },
};

export default function CoachingFunnels() {
  const service = {
    '@context': 'https://schema.org', '@type': 'Service', name: 'Managed sales funnels for independent coaches',
    description, url, serviceType: 'Coaching funnel design and management',
    provider: { '@type': 'Organization', name: 'Compel', '@id': 'https://getcompel.co/#organization' },
  };
  return <div className="public-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(service) }} />
    <main id="main-content" className="studio-wrap public-content">
      <header className="public-intro funnel-intro">
        <p className="small-label">Done-for-you funnels for independent coaches</p>
        <h1>Turn more referrals into <em>qualified discovery calls.</em></h1>
        <p>Compel builds your coaching page, connects it to your calendar and manages follow-up. You decide who fits your practice and take the calls.</p>
        <p>{programme.summary} <Link href="#case-study-terms">See the terms</Link>.</p>
        <Link href="/#application" className="studio-button">Apply for the free case study <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </header>
      <div className="service-example">
        <section>
          <h2>What a referral hears</h2>
          <p>“She helped me hand off pricing decisions. You should talk to her.”</p>
          <span>Example introduction</span>
        </section>
        <section>
          <h2>What they could see next</h2>
          <p>“Bring a quote your team couldn’t send without you. We’ll look at which decision they needed you to make.”</p>
          <span>Example invitation</span>
        </section>
      </div>
      <div className="public-prose">
        <h2>What happens between the two</h2>
        <p>We start with the link you actually send. If the page asks someone to choose between several services, we write a clearer route to the right offer. We connect it to your calendar and keep the questions you need to judge fit.</p>
        <p>We set up a record of each enquiry and the follow-up it needs. A prospect who moves a call should get the new time. A buyer waiting on their employer needs a different reply from someone ready to start.</p>
        <p>See how that works for <Link href="/coaches/executive-coaching">an executive coach and an HR sponsor</Link> or <Link href="/coaches/business-coaching">a business coach working with owners</Link>.</p>
        <h2>When a managed funnel makes sense</h2>
        <p>If the same questions come up before every booking, or enquiries sit unanswered between sessions, we can take that work off your plate. You still decide who you coach and handle the sales conversation.</p>
        <p>This work depends on people already finding you. If you need your first introduction, start with <Link href="/learn/how-to-get-coaching-clients-online">how to get coaching clients</Link>. If you want to run it yourself, use the <Link href="/learn/coaching-funnel-template">referral template</Link>.</p>
        <h2>What can visitors check before they book?</h2>
        <p>In our <Link href="/learn/discovery-call-length-and-cost">study of 11 coaching pages</Link>, four gave a duration and explicitly said the first conversation was free. In a separate <Link href="/learn/executive-coaching-discovery-call-length">review of 22 pages</Link>, 13 gave a duration. These observations help us decide what to check. Your own numbers tell us what happens next.</p>
        <h2>How we’ll judge the change</h2>
        <p>We agree on what a suitable enquiry looks like and compare your numbers before and after launch. We count people who attend and fit your offer separately from everyone who books. You can <Link href="/tools/discovery-call-calculator">check your current booking rate</Link> now.</p>
        <h2>Who manages my funnel after launch?</h2>
        <p>You work directly with <Link href="/about">Aymen Dellas</Link>, Compel’s founder. Before launch, we test what happens when someone qualifies, books, moves a call or needs a different next step. We check that booking stops the invitations and that moving a call cancels the old reminder.</p>
        <p>During the study, you tell us who attended and who was a good fit. We adjust the page, booking flow and emails, then walk you through the results and show you how to run the system yourself.</p>
        <h2 id="case-study-terms">What does the case study cost?</h2>
        <p>We introduced this programme on <time dateTime="2026-12-19">19 December 2026</time>. It’s for independent coaches who already get visitors, sign clients through discovery calls and have room for new clients.</p>
        <p><strong>{programme.summary}</strong> {programme.fee}</p>
        <p>We use your existing tools or free plans where possible. If a feature needs a paid subscription, we explain its cost and alternatives before you decide. Any work after day 60 is a separate decision.</p>
        <p>{programme.permission}</p>
        <p>Send your email address and the link you give prospective clients. We’ll reply by email about fit. You don’t need a sales call to apply.</p>
      </div>
      <Link className="studio-button mt-5" href="/#application">Apply for the case study <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </main>
    <Footer />
  </div>;
}
