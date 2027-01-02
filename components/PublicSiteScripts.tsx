"use client";
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useState } from 'react';
import posthog from 'posthog-js';
import { isPostHogPage } from '@/lib/posthog-path';
import { entry, trackPublicAction } from '@/lib/search-entry';
import Script from 'next/script';
import { isPrivateSitePath } from '@/lib/private-site-path';
export function PublicSiteScripts() {
  const pathname = usePathname();
  const [analyticsReady, setAnalyticsReady] = useState(false);
  // Stop before replay's DOM observer sees a private page after client navigation.
  useLayoutEffect(() => {
    if (!posthog.__loaded) return;
    if (!isPostHogPage(pathname)) posthog.stopSessionRecording();
    else if (posthog.config.disable_session_recording) posthog.startSessionRecording();
  }, [pathname]);
  useEffect(() => {
    if (isPrivateSitePath(pathname)) return;
    entry();
  }, [pathname]);
  useEffect(() => {
    if (analyticsReady && pathname === '/coaching-funnels') trackPublicAction('service_view');
  }, [analyticsReady, pathname]);
  if (isPrivateSitePath(pathname)) return null;
  return <>
        <Script id="microsoft-clarity" strategy="afterInteractive" type="text/javascript">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "ymtpyq0lb1");
          `}
        </Script>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-T46JFTGK75" strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive" onReady={() => setAnalyticsReady(true)}>
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-T46JFTGK75');
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": "https://getcompel.co/#organization",
              "name": "Compel",
              "url": "https://getcompel.co",
              "logo": "https://getcompel.co/brand/compel-logo.png",
              "description": "Compel builds and manages coaching funnels for independent coaches, from the first page a prospect sees to the follow-up after a discovery call.",
              "image": "https://getcompel.co/opengraph-image",
              "knowsAbout": [
                "coaching funnels",
                "coaching consultation journeys",
                "conversion optimization",
                "landing page design",
                "email nurture sequences",
                "discovery call booking systems"
              ],
              "contactPoint": {
                "@type": "ContactPoint",
                "contactType": "sales",
                "email": "aymen@getcompel.co"
              },
              "founder": { "@type": "Person", "name": "Aymen Dellas", "url": "https://getcompel.co/about", "sameAs": ["https://www.linkedin.com/in/aymen-dellas-0a3134220/"] }
            })
          }}
        />
  </>;
}
