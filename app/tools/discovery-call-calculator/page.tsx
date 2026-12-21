import type { Metadata } from 'next';
import Link from 'next/link';
import Footer from '@/components/Footer';
import ArticleCTA from '@/components/ArticleCTA';
import BookingCheck from './BookingCheck';

const title = 'Discovery Call Booking Rate Calculator for Coaches | Compel';
const description = 'Compare calendar opens with confirmed calls. Calculate your booking rate and check what might stop someone from choosing a time.';
const url = 'https://getcompel.co/tools/discovery-call-calculator';
const images = ['https://getcompel.co/opengraph-image'];
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, images }, twitter: { card: 'summary_large_image', title, description, images },
};

export default function BookingPage() {
  return <div className="public-page">
    <main id="main-content" className="studio-wrap public-content">
      <header className="public-intro">
        <Link href="/learn" className="small-label">Coaching guides / Free calculator</Link>
        <h1>How many visitors <em>book a discovery call?</em></h1>
        <p>See how many people open your calendar and leave without booking. The numbers below are an example. Replace them with your own.</p>
      </header>

      <BookingCheck />
      <section className="public-prose">
        <h2>How to count a booking</h2>
        <p>Use one group of unique visitors from the same source and time period. Count each person once, even when they open the calendar twice or move a meeting. Leave out test bookings.</p>
        <p><strong>Calendar completion</strong> is confirmed callers divided by people who opened the calendar. <strong>Page booking rate</strong> is confirmed callers divided by visitors to the offer. Multiply either fraction by 100 to get a percentage.</p>
        <p>For example, six bookings from 30 calendar visitors gives 20% completion. If 200 people visited the offer, the booking rate for the page is 3%.</p>
        <h2>What to check next</h2>
        <p>Before someone opens your calendar, can they see what the conversation is for, how long it takes and whether there’s a charge? See <Link href="/learn/discovery-call-length-and-cost">how 11 coaching pages handled these details</Link> and <Link href="/learn/executive-coaching-discovery-call-length">the separate executive coaching study</Link>.</p>
        <p>Look at <Link href="/learn/increase-coaching-discovery-calls">what to test at each step</Link>. If people apply before they can choose a time, use the <Link href="/tools/coaching-funnel-calculator">application funnel calculator</Link> to include attendance and sales.</p>
      </section>
      <ArticleCTA />
    </main>
    <Footer />
  </div>;
}
