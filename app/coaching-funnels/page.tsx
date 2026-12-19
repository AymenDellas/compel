import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Footer from '@/components/Footer';

const title = 'Done-for-you sales funnels for independent coaches | Compel';
const description = 'Compel rebuilds your coaching offer page and connects the booking process to personal follow-up. For coaches with existing traffic and too few qualified calls.';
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
      <header className="public-intro">
        <p className="small-label">For independent coaches</p>
        <h1>Turn more referrals into <em>qualified discovery calls.</em></h1>
        <p>You’re getting introductions, but too few turn into conversations. Compel builds and manages the sales funnel behind your coaching offer, from the page a referral opens to the email after your call.</p>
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
        <h2>How we’ll judge the change</h2>
        <p>We agree on what a suitable enquiry looks like and compare your numbers before and after launch. We count people who attend and fit your offer separately from everyone who books. You can <Link href="/tools/discovery-call-calculator">check your current booking rate</Link> now.</p>
        <p>For our first case studies, we’ll rebuild the funnel and manage it for 60 days after launch at no charge. In return, we ask for permission to document the work and share the results. Sending an application doesn’t grant that permission.</p>
      </div>
      <Link className="studio-button mt-5" href="/#case-study">See what the case study involves <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </main>
    <Footer />
  </div>;
}
