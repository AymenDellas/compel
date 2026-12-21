import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { hero } from '@/content/home';
import './globals.css';
import './studio.css';
import './resources.css';
import './landing.css';

const manrope = localFont({ src: './fonts/Manrope-Variable.ttf', variable: '--font-manrope', weight: '200 800', display: 'swap' });
const editorial = localFont({ src: './fonts/InstrumentSerif-Italic.ttf', variable: '--font-editorial', weight: '400', style: 'italic', display: 'swap' });

const geist = localFont({ src: './fonts/Geist-Latin.woff2', variable: '--font-geist', weight: '100 900', display: 'swap' });
const title = 'Compel | More Qualified Discovery Calls for Independent Coaches';
const description = 'Compel builds booking funnels for independent coaches with existing traffic. Selected case study partners get a free rebuild and 60 days of management after launch.';

export const metadata: Metadata = {
  metadataBase: new URL('https://getcompel.co'),
  title,
  description,
  alternates: {
    canonical: 'https://getcompel.co/',
  },
  openGraph: {
    title,
    description,
    type: 'website',
    url: 'https://getcompel.co/',
    siteName: 'Compel',
    locale: 'en_US',
    images: [
      {
        url: 'https://getcompel.co/opengraph-image',
        width: 1200,
        height: 630,
        alt: `Compel. ${hero.lines.join(' ')}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['https://getcompel.co/opengraph-image'],
  },
  icons: {
    icon: '/favicon.svg',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

import { MotionProvider } from '../components/MotionProvider';
import { Navbar } from '../components/Navbar';
import { LeadCaptureProvider } from '../components/LeadCaptureProvider';
import { LeadCaptureModal } from '../components/LeadCaptureModal';
import { PublicSiteScripts } from '../components/PublicSiteScripts';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`bg-background text-text ${manrope.variable} ${editorial.variable} ${geist.variable} ${manrope.className}`}
      >
        <LeadCaptureProvider>
          <MotionProvider>
            <Navbar />
            {children}
          </MotionProvider>
          <LeadCaptureModal />
        </LeadCaptureProvider>

        <PublicSiteScripts />
      </body>
    </html>
  );
}
