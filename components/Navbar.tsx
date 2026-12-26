'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import CompelLogo from './CompelLogo';
import { isPrivateSitePath } from '@/lib/private-site-path';
import { announcement } from '@/content/home';

const links = [
  ['system', 'The system'], ['case-study', 'Case study'],
  ['how-it-works', 'How it works'], ['faq', 'FAQs'],
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const prefix = pathname === '/' ? '' : '/';
  // Same-page anchors use the home page's motion. Other pages mount it via the router.
  const ApplyLink = pathname === '/' ? 'a' : Link;

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  if (isPrivateSitePath(pathname) || pathname === '/application') return null;
  return <>
    <a href="#main-content" className="studio-skip">Skip to content</a>
    <header className="studio-header" id="beginning">
      {pathname === '/' && <div className="announcement">
        <span>{announcement.message}</span>{' '}
        <a href="#case-study">{announcement.action} <ArrowRight size={14} aria-hidden="true" /></a>
      </div>}
      <nav className="studio-navigation" ref={nav} aria-label="Main navigation"
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
        <a href={prefix || '#beginning'} className="studio-wordmark" onClick={() => setOpen(false)} aria-label="Compel home">
          <CompelLogo dark width={117} />
        </a>
        <ApplyLink href={prefix + '#application'} className="nav-apply" onClick={() => setOpen(false)}>
          Apply for free <ArrowUpRight size={16} aria-hidden="true" />
        </ApplyLink>
        <button ref={toggle} type="button" className="nav-toggle" aria-expanded={open} aria-controls="chapters"
          aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}>
          <Plus size={21} aria-hidden="true" />
        </button>
        <div className="menu-ink" aria-hidden="true">
          <svg width="0" height="0" className="absolute">
            <filter id="menu-fusion" x="-30%" y="-60%" width="160%" height="200%">
              <feGaussianBlur stdDeviation="5" />
              <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -11" />
            </filter>
          </svg>
          {links.map(([id], i) => <i key={id} style={{ '--step': i } as CSSProperties} />)}
        </div>
        <div className="chapters" id="chapters" data-open={open}>
          {links.map(([id, label]) => <a key={id} href={prefix + '#' + id} onClick={() => setOpen(false)}>{label}</a>)}
        </div>
      </nav>
    </header>
  </>;
}
