import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export default function ArticleCTA() {
  return (
    <aside className="public-review">
      <h2>Already getting visitors, but <em>too few calls?</em></h2>
      <p>For our first case studies, we’ll rebuild your coaching funnel and manage it for 60 days after launch at no charge. We’ll review your offer and reply by email about fit.</p>
      <Link className="studio-button" href="/#application">Apply for the case study <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </aside>
  );
}
