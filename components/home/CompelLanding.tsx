import Link from 'next/link';
import { programme } from '@/content/programme';
import DiscoveryResearch from '../DiscoveryResearch';
import { ArrowDown, ArrowUpRight, CalendarX2, ClipboardList, MessageCircleQuestion, Clock4, MailMinus, Sparkle } from 'lucide-react';
import { hero, problem, system, study, processSteps, faq, application } from '@/content/home';
import Footer from '../Footer';
import { Desk, Tick } from './Desk';
import { ApplicationForm } from './ApplicationForm';
import { Questions, SystemExplorer, Reveal } from './Interactions';
import { LandingMotion } from './LandingMotion';
import { Emphasis } from './Emphasis';

const problemIcons = [MessageCircleQuestion, ClipboardList, MailMinus, CalendarX2, Clock4];

export default function CompelLanding() {
  return <>
    <main id="main-content" className="landing">
      <LandingMotion />
      <section className="cover light-field grain" aria-labelledby="home-title">
        <Desk />
        <div className="cover-content">
          <div className="audience"><span className="sun" />{hero.audience}</div>
          <h1 id="home-title">
            <span>{hero.lines[0]}</span>{' '}
            <span>{hero.lines[1]}</span>{' '}
            <span className="blue-ink">{hero.lines[2]}</span>
          </h1>
          <p className="cover-lead">{hero.description}</p>
          <a className="studio-button" href="#system">{hero.action}<ArrowDown size={19} aria-hidden="true" /></a>
        </div>
      </section>

      <section className="studio-wrap bridge">
        <Reveal className="progress-line" ariaHidden>
          {['Enquiry', 'Qualified', 'Booked', 'Attended'].map(label =>
            <span key={label}><i><Tick /></i>{label}</span>)}
        </Reveal>
        <p>{hero.support} <Link className="research-link" href="/coaching-funnels">See what we manage</Link>.</p>
      </section>

      <section className="loss" aria-labelledby="loss-title">
        <header className="section-intro">
          <h2 id="loss-title">{problem.heading}</h2>
          <p>{problem.intro}</p>
        </header>
        <div className="loss-items">
          <svg className="loss-outline" aria-hidden="true">
            <rect width="100%" height="100%" />
          </svg>
          {problem.items.map(({ title, body }, index) => {
            const Icon = problemIcons[index];
            return <article key={title}>
              <span className="loss-icon" aria-hidden="true"><Icon size={21} strokeWidth={1.75} /></span>
              <h3>{title}</h3>
              <p>{body[0]}</p>
            </article>;
          })}
        </div>
      </section>

      <section className="studio-wrap system" id="system" aria-labelledby="system-title">
        <header className="section-intro">
          <h2 id="system-title">{system.heading}</h2>
          <p><Emphasis text={system.intro} /></p>
        </header>
        <SystemExplorer />
      </section>

      <section className="invitation light-field grain" id="case-study" aria-labelledby="study-title">
        <div className="studio-wrap">
          <header className="section-intro">
            <div className="audience"><Sparkle size={15} fill="currentColor" />{study.label}</div>
            <Reveal className="study-heading">
              <h2 id="study-title">{study.lead} <span className="blue-ink">{study.highlight}</span></h2>
            </Reveal>
            <p>{study.intro}</p>
          </header>
          <div className="study-ticket">
            <div className="ticket-left">
              <Reveal className="day-count" ariaHidden><b>6</b><b>0</b><span>days</span></Reveal>
              <p><Emphasis text={study.scope} /></p>
              <p><strong>{study.promise}</strong></p>
            </div>
            <div className="ticket-right">
              {study.terms.map(term => <p key={term}>{term}</p>)}
              <p><Link className="underline underline-offset-4" href={programme.termsPath}>Read the case study terms</Link></p>
              <a className="studio-button" href="#application">{study.action}<ArrowUpRight size={18} aria-hidden="true" /></a>
              <p className="fine">{study.note}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="studio-wrap process" id="how-it-works" aria-labelledby="work-title">
        <header className="section-intro">
          <h2 id="work-title">{processSteps.heading}</h2>
          <p>{processSteps.intro}</p>
        </header>
        <ol className="steps">
          {processSteps.items.map(({ title, body }) => <li key={title}>
            <h3><span>{title.slice(0, 2)}</span>{' '}{title.slice(3)}</h3>
            {body.map(text => <p key={text}>{text}</p>)}
          </li>)}
        </ol>
      </section>
      <section className="studio-wrap home-research" aria-labelledby="home-research-title">
        <header className="section-intro">
          <span className="small-label">Original research by Compel</span>
          <h2 id="home-research-title">What can a referral tell before they book?</h2>
          <p>We looked for two details a visitor might need before opening a calendar. How much time should they set aside, and will they pay for the call?</p>
        </header>
        <DiscoveryResearch />
        <p>These separate studies describe what each page said. We didn’t measure bookings. <Link className="research-link" href="/tools/discovery-call-calculator">Check your own booking rate</Link>.</p>
      </section>
      <section className="studio-wrap split-section faq" id="faq" aria-labelledby="questions-title">
        <h2 className="section-aside" id="questions-title">{faq.heading}</h2>
        <Questions />
      </section>

      <section className="apply light-field grain" aria-labelledby="apply-title">
        <div className="studio-wrap">
          <header>
            <h2 id="apply-title">{application.heading}</h2>
            <p>{application.intro}</p>
            <svg className="flight" viewBox="0 0 390 155" aria-hidden="true" fill="none">
              <path stroke="#4d70c2" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="4 7"
                d="M5 100C55 153 170 154 160 91C152 41 65 84 116 122C162 156 236 127 275 67"/>
              <g transform="rotate(8 315 55)">
                <path d="M261 40 370 7 305 86 295 54Z" fill="#204bc8"/>
                <path d="M305 86 309 59 335 70Z" fill="#113890"/>
                <path d="M261 40 370 7 295 54Z" fill="#609dff"/>
                <path d="M309 59 370 7 350 83Z" fill="#397bff"/>
                <path d="M295 54 370 7 309 59 305 86Z" fill="#9dc5ff"/>
              </g>
            </svg>
          </header>
          <ApplicationForm />
        </div>
      </section>
    </main>
    <Footer />
  </>;
}
