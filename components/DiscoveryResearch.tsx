import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const samples = [
  {
    title: 'Both time and cost',
    observation: 'pages gave a duration and explicitly said the first call was free.',
    context: 'US and Canada searches · 19 Dec 2026',
    href: '/learn/discovery-call-length-and-cost',
    count: 4, total: 11,
  },
  {
    title: 'Time for the first call',
    observation: 'pages gave a length for the introductory conversation.',
    context: 'UK searches · 17 Dec 2026',
    href: '/learn/executive-coaching-discovery-call-length',
    count: 13, total: 22,
  },
];

export default function DiscoveryResearch() {
  return (
    <div className="research-notes">
      {samples.map(sample => (
        <Link className="research-note" href={sample.href} key={sample.href}>
          <span className="research-title">{sample.title}<ArrowUpRight size={20} aria-hidden="true" /></span>
          <span className="research-grid" aria-hidden="true">
            {Array.from({ length: sample.total }, (_, i) => <i key={i} className={i < sample.count ? 'filled' : ''} />)}
          </span>
          <span className="research-observation"><strong>{sample.count} of {sample.total}</strong> {sample.observation}</span>
          <span className="research-context">{sample.context}</span>
        </Link>
      ))}
    </div>
  );
}
