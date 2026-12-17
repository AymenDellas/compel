import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="studio-wrap studio-footer">
      <nav className="studio-footer-guides" aria-label="Website redesign and resources">
        <Link href="/coaches/executive-coaching">Website redesign for executive coaches</Link>
        <Link href="/coaches/business-coaching">Website redesign for business coaches</Link>
        <Link href="/learn">Coaching guides</Link>
        <Link href="/tools/coaching-funnel-calculator">Funnel calculator</Link>
      </nav>
      <div className="site-colophon">
        <p>© {new Date().getFullYear()} Compel</p>
        <nav aria-label="Business and legal information">
          <Link href="/about">About</Link>
          <a href="mailto:aymen@getcompel.co">Contact</a>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
