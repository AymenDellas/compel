'use client';

import Link from 'next/link';
import posthog from 'posthog-js';
import { useEffect } from 'react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    posthog.captureException(error);
  }, [error]);

  return (
    <main id="main-content" className="public-page flex flex-col items-center justify-center min-h-[70vh] text-center px-6">
      <h1 className="text-4xl md:text-6xl font-semibold mb-6 tracking-tight">This page didn’t load</h1>
      <div className="flex flex-wrap justify-center items-center gap-6">
        <button type="button" className="studio-button" onClick={reset}>Try again</button>
        <Link href="/" className="underline">Return home</Link>
      </div>
    </main>
  );
}
