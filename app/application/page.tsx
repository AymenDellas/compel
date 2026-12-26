import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ArrowUp, CalendarCheck2, ChartNoAxesCombined, PanelsTopLeft, Plus, Send } from 'lucide-react';
import CompelLogo from '@/components/CompelLogo';
import { ApplicationForm } from '@/components/home/ApplicationForm';
import { programme } from '@/content/programme';
import { Film } from './Film';
import styles from './application.module.css';

const title = 'Free coaching funnel rebuild and 60 days of management | Compel';
const description = 'Apply for one of 10 places in the Compel case study. Aymen will rebuild your coaching funnel for free, manage it for 60 days after launch and track qualified calls.';
const url = 'https://getcompel.co/application';
const images = [{ url: '/application/overview.jpg', width: 1200, height: 630, alt: 'Free coaching funnel rebuild and 60 days of management from Compel' }];

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: { type: 'website', siteName: 'Compel', url, title, description, images },
  twitter: { card: 'summary_large_image', title, description, images },
  robots: { index: false, follow: true },
};

const benefits = [
  [PanelsTopLeft, 'A new landing page', 'I’ll write the copy and build the page around the clients you want to work with.'],
  [CalendarCheck2, 'Client screening and booking', 'We’ll agree on who you want to meet. I’ll set up the questions and connect your calendar.'],
  [Send, 'Follow-up in your voice', 'I’ll set up your CRM and write the emails people receive before and after a discovery call.'],
  [ChartNoAxesCombined, '60 days of management', 'From launch, I’ll track bookings and attendance, test changes and make the updates myself.'],
] as const;

const questions = [
  ['Who’s a good fit?', 'I’m looking for independent executive, business and leadership coaches who sign clients through discovery calls. It helps if people already visit your offer page and you have room for new clients.'],
  ['What happens after I apply?', 'I’ll personally review your coaching page and the steps it takes to book with you. I’ll email you to let you know whether we’re a fit and what I’d work on first.'],
  ['Does it cost anything if I get more bookings?', programme.summary + ' ' + programme.fee],
  ['Will I need to pay for new tools?', 'I’ll work with your current tools and free plans where possible. If a feature needs a paid subscription, I’ll explain the cost and the alternatives before you decide.'],
  ['What would you share publicly?', 'I’d like to show what changed in the funnel and compare qualified bookings and attendance before and after. You approve what I share. Your prospects’ details and private conversations stay private.'],
  ['What happens on day 60?', 'We’ll go through the results together. I’ll show you how to run the page, booking system and follow-up emails yourself. You decide whether we keep working together.'],
];

export default function ApplicationPage() {
  return <>
    <a className="studio-skip" href="#main-content">Skip to content</a>
    <header className="studio-header">
      <nav aria-label="Case study" className={styles.nav}>
        <Link href="/" prefetch={false} aria-label="Compel home" className="studio-wordmark"><CompelLogo dark width={118} /></Link>
        <a href="#included">What’s included</a>
        <a href="#questions">FAQs</a>
        <a href="#application" className="nav-apply">Apply now <ArrowDown size={16} aria-hidden="true" /></a>
      </nav>
    </header>
    <main className={`landing ${styles.page}`} id="main-content">
      <section className={`grain ${styles.hero}`} aria-labelledby="offer-title">
        <div className={styles.invite}>
          <span className="sun" aria-hidden="true" />
          Case study for 10 independent coaches
        </div>
        <h1 id="offer-title">Your coaching funnel, <span>rebuilt <em>for free.<svg aria-hidden="true" viewBox="0 0 232 16" preserveAspectRatio="none">
          <path d="M4 13Q93 -4 228 8C176 6 83 7 4 15Z" fill="currentColor" />
        </svg></em></span></h1>
        <p className={styles.lead}>I’ll manage your funnel for <strong>60 days after launch</strong> to help more of the right people book a discovery call and show up.</p>
        <Film />
        <a className="studio-button" href="#application">Apply for the case study <ArrowDown size={18} aria-hidden="true" /></a>
      </section>

      <div className={styles.offer}>
        <section aria-labelledby="included" className={styles.scope}>
          <h2 id="included">What’s included</h2>
          <ul>
            {benefits.map(([Icon, name, detail]) => <li key={name}>
              <Icon size={23} strokeWidth={1.75} aria-hidden="true" />
              <div><h3>{name}</h3><p>{detail}</p></div>
            </li>)}
          </ul>
          <p className={styles.exchange}><strong>You keep everything I build.</strong> In return, I’d like to document the work as a case study. We’ll agree on what I can share before we start.</p>
        </section>
        <div className={styles.form}>
          <ApplicationForm title="Apply for the case study" />
        </div>
      </div>
      <section id="questions" aria-labelledby="questions-title" className={styles.faq}>
        <h2 id="questions-title">Before you apply</h2>
        <div className={styles.answers}>
          {questions.map(([question, answer]) => <details key={question} name="study-questions">
            <summary>{question}<Plus size={19} aria-hidden="true" /></summary>
            <p>{answer}</p>
          </details>)}
        </div>
        <a className="studio-button" href="#application">Apply for the case study <ArrowUp size={18} aria-hidden="true" /></a>
      </section>
    </main>
    <footer className={styles.footer}>
      <Link href="/" prefetch={false} aria-label="Compel home"><CompelLogo dark width={96} /></Link>
      <a href="mailto:aymen@getcompel.co">aymen@getcompel.co</a>
      <Link href="/privacy" prefetch={false}>Privacy</Link>
      <Link href="/terms" prefetch={false}>Terms</Link>
    </footer>
  </>;
}
