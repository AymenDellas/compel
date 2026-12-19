'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Plus, ArrowRight, Check, Video, Mail, ChevronDown, CornerDownRight, CalendarCheck, Globe, Send, ContactRound, ChartNoAxesColumn, Clock } from 'lucide-react';
import { faq, system } from '@/content/home';
import { Portrait, Tick, Calendar } from './Desk';
import { Emphasis } from './Emphasis';

// Static HTML is already visible. Animate only when an illustration is first seen.
export function Reveal({ className, children, ariaHidden }: { className: string; children: ReactNode; ariaHidden?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        node.dataset.seen = 'true';
        observer.disconnect();
      }
    }, { threshold: .25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={className} aria-hidden={ariaHidden}>{children}</div>;
}

export function Questions() {
  const [expanded, setExpanded] = useState<number | null>(null);
  return <div className="questions">
    {faq.items.map(({ title, body }, index) => {
      const open = expanded === index;
      return <div key={title} className="disclosure">
        <h3><button type="button" aria-expanded={open} aria-controls={'answer-' + index}
          onClick={() => setExpanded(open ? null : index)}>{title}<Plus size={20} aria-hidden="true" /></button></h3>
        <div className="answer" id={'answer-' + index} aria-hidden={!open}>
          <div>{body.map(line => <p key={line}>{line}</p>)}</div>
        </div>
      </div>;
    })}
  </div>;
}

const icons = [Globe, CalendarCheck, Send, Mail, ContactRound, ChartNoAxesColumn];
const names = ['Emma Parker', 'Sam Hill', 'Olivia Reed'];

function Example({ index }: { index: number }) {
  switch (index) {
    case 0: return <div className="sample-page">
      <div className="browser-bar"><i /><i /><i /><span>Leadership coaching</span></div>
      <div className="browser-cover">
        <Portrait index={2} />
        <strong>Lead your first team with confidence.</strong>
        <span>Book a discovery call <ArrowRight size={13} /></span>
      </div>
    </div>;
    case 1: return <div className="sample-calendar">
      <Calendar />
      <div><span>09:30</span><span>10:00 <Check size={14}/></span><span>11:30</span></div>
    </div>;
    case 2: return <div className="sample-email">
      <div className="email-head"><Portrait index={2} /><span>To Emma</span><Send size={18} /></div>
      <strong>Between coaching sessions</strong>
      <div>Hi Emma,</div>
      <div>You asked how much time you’d need to set aside each week.</div>
      <i /><i />
      <div className="sent-stamp"><Tick />Sent</div>
    </div>;
    case 3: return <div className="sample-reminders">
      <div><Video /><span>Discovery call<strong>Wednesday, 10:00</strong></span><Tick /></div>
      <CornerDownRight />
      <div><Mail /><span>Check in with Emma<strong>Friday, 09:00</strong></span><Clock /></div>
    </div>;
    case 4: return <div className="sample-enquiries">
      <div><strong>Enquiries</strong><ChevronDown size={16}/></div>
      {names.map((name, i) => <div key={name}><Portrait index={i}/>{name}<span>{['Follow up', 'Booked', 'Attended'][i]}</span></div>)}
    </div>;
    default: return <div className="sample-sources">
      <strong>Qualified calls</strong>
      {['Referrals', 'LinkedIn', 'Newsletter'].map(label => <div key={label}>{label}<i /></div>)}
    </div>;
  }
}


export function SystemExplorer() {
  const [active, setActive] = useState(0);
  return <div className="explorer">
    <div className="explorer-sections">
      {system.items.map(({title, body}, index) => {
        const Icon = icons[index];
        const expanded = index === active;
        return <div className="disclosure" key={title}>
          <h3><button type="button" aria-expanded={expanded} aria-disabled={expanded} aria-controls={'scope-' + index}
            onClick={() => setActive(index)}>
            <Icon size={21} strokeWidth={1.65} aria-hidden="true" />
            {title}<ChevronDown size={19} aria-hidden="true" />
          </button></h3>
          <div id={'scope-' + index} className="answer" aria-hidden={!expanded}>
            <div>{body.map(text => <p key={text}><Emphasis text={text}/></p>)}</div>
          </div>
        </div>;
      })}
    </div>
    <Reveal className="example-stage light-field grain" ariaHidden>
      <div className="example-caption">Illustrative example</div>
      <div key={active} className="example">
        <div className="skeleton"><i /><i /><i /></div>
        <div className="sample"><Example index={active} /></div>
      </div>
    </Reveal>
  </div>;
}
