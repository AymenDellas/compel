import type { Metadata } from 'next';
import Link from 'next/link';
import ArticleCTA from '@/components/ArticleCTA';
import Footer from '@/components/Footer';
import FunnelCalculator from '@/components/FunnelCalculator';

export const metadata: Metadata = {
  title: 'Free Coaching Funnel Conversion Calculator | Compel',
  description: 'Calculate visitor-to-lead, lead-to-booking, show-up, and client conversion rates from your own coaching funnel numbers.',
  alternates: { canonical: 'https://getcompel.co/tools/coaching-funnel-calculator' },
  openGraph: {
    title: 'Free Coaching Funnel Conversion Calculator | Compel',
    description: 'See where prospects move forward or drop out of your coaching funnel using your own numbers.',
    url: 'https://getcompel.co/tools/coaching-funnel-calculator',
    type: 'website',
    images: [{ url: 'https://getcompel.co/opengraph-image' }],
  },
};

export default function CoachingFunnelCalculatorPage() {
  return (
    <div className="public-page">
      <main id="main-content" className="studio-wrap public-content">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-neutral-400">
          <Link href="/" className="hover:text-accent">Home</Link> <span aria-hidden="true">/</span> <Link href="/learn" className="hover:text-accent">Learn</Link> <span aria-hidden="true">/</span> Funnel calculator
        </nav>
        <header className="mb-12 max-w-3xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-accent">Free tool for coaches</p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Coaching funnel conversion calculator</h1>
          <p className="mt-6 text-lg leading-relaxed text-neutral-300">Enter your real visitor, lead, booking, attendance, and client counts. If you track which attendees fit your practice, add that number too. See the conversion rate at each step without relying on a generic industry benchmark.</p>
        </header>
        <p className="mb-6">No enquiry form before your calendar? <Link className="underline text-accent" href="/tools/discovery-call-calculator">Use the direct booking calculator</Link>.</p>
        <FunnelCalculator />

        <section className="mt-20 max-w-4xl" aria-labelledby="how-to-read">
          <h2 id="how-to-read" className="text-2xl font-semibold">How to read the numbers</h2>
          <div className="mt-6 space-y-5 leading-relaxed text-neutral-300">
            <p>Each rate is the next stage divided by the previous stage. For example, if 20 of 100 leads book a call, your lead-to-booking rate is 20%. Use counts from the same month and the same traffic source.</p>
            <p>A lower rate does not automatically mean that step is broken. Look at lead quality, offer fit, traffic source, and the size of your sample. Compare against your own history before changing a page or email sequence.</p>
            <p>If bookings lag behind leads, inspect the invitation and scheduling flow. If many booked calls are missed, inspect confirmation and reminders. If attended calls rarely become clients, review qualification and the offer itself.</p>
          </div>
          <div className="public-prose">
            <h2>Two sources, the same number of calls</h2>
            <p>Suppose 40 referrals lead to 12 enquiries and 6 bookings. Then 300 visitors from a LinkedIn post lead to 30 enquiries and 6 bookings. Half the referred leads booked, compared with one in five from the post. A combined figure would hide that difference.</p>
            <p>Run each group separately. Follow the same people through to a decision, even if their call falls next month. If visitors go straight to a calendar, use confirmed bookings divided by unique visitors for your <Link href="/learn/coaching-website-conversion-rate">website booking rate</Link>.</p>
            <p>To measure qualified attendance, divide the number of suitable attendees by unique offer visitors. Two suitable attendees from 200 visitors means one per 100. Before changing your form, check <Link href="/learn/discovery-call-length-and-cost">whether your invitation explains both cost and duration</Link>.</p>
            <p>See how a redesign could work for <Link href="/coaches/executive-coaching">executive coaches</Link> or <Link href="/coaches/business-coaching">business coaches</Link>.</p>
          </div>
          <h2 className="mt-12 text-2xl font-semibold">Learn what to improve next</h2>
          <ul className="mt-6 list-disc space-y-3 pl-6 text-neutral-300">
            <li><Link className="text-accent underline underline-offset-4" href="/learn/coaching-funnel-template">Map the path from a referral to paid work</Link></li>
            <li><Link className="text-accent underline underline-offset-4" href="/learn/coaching-booking-page-best-practices">Reduce booking page friction</Link></li>
            <li><Link className="text-accent underline underline-offset-4" href="/learn/coaching-website-conversion-rate">Understand coaching website conversion rates</Link></li>
          </ul>
        </section>
        <ArticleCTA />
      </main>
      <Footer />
    </div>
  );
}
