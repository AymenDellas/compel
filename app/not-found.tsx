import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main-content" className="public-page flex flex-col items-center justify-center min-h-[70vh] text-center px-6">
      <p className="small-label">404</p>
      <h1 className="text-4xl md:text-6xl font-semibold mb-5 tracking-tight">Page not found</h1>
      <p className="mb-8">This link may be out of date.</p>
      <Link href="/" className="studio-button">Return home</Link>
    </main>
  );
}
