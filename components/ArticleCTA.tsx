import { programme } from '@/content/programme';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export default function ArticleCTA() {
  return (
    <aside className="public-review">
      <h2>Already getting visitors, but <em>too few calls?</em></h2>
      <p>{programme.summary} We ask to share agreed findings. <Link className="underline underline-offset-4" href={programme.termsPath}>Read the case study terms</Link>.</p>
      <Link className="studio-button" href="/#application">Apply for the case study <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </aside>
  );
}
