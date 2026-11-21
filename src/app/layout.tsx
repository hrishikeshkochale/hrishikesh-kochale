import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';
import { getSettings } from '@/lib/content';
import { SITE_NAME, siteUrl } from '@/lib/seo';
import './globals.css';

const serif = localFont({
  src: [
    { path: '../fonts/newsreader-roman.woff2', style: 'normal', weight: '200 800' },
    { path: '../fonts/newsreader-italic.woff2', style: 'italic', weight: '200 800' },
  ],
  variable: '--nf-serif',
  display: 'swap',
  fallback: ['Iowan Old Style', 'Georgia', 'serif'],
});

const sans = localFont({
  src: '../fonts/archivo.woff2',
  weight: '100 900',
  variable: '--nf-sans',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});

const mono = localFont({
  src: [
    { path: '../fonts/plex-mono-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/plex-mono-500.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--nf-mono',
  display: 'swap',
  fallback: ['ui-monospace', 'Menlo', 'monospace'],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const description = settings.statement || settings.roleLine || '';
  return {
    metadataBase: new URL(siteUrl('/')),
    title: {
      default: `${settings.name}: ${settings.headlineProfessional} ${settings.headlinePersonal}`,
      template: `%s | ${SITE_NAME}`,
    },
    description,
    applicationName: SITE_NAME,
    authors: [{ name: settings.name, url: siteUrl('/') }],
    creator: settings.name,
    keywords: [
      settings.name,
      'market research analyst',
      'data analytics',
      'artificial intelligence',
      'generative AI',
      'business intelligence',
      'technology strategy',
    ],
    openGraph: { siteName: SITE_NAME, type: 'website', locale: 'en_US', url: siteUrl('/') },
    twitter: { card: 'summary_large_image' },
    alternates: { canonical: siteUrl('/') },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0B0D10' },
    { media: '(prefers-color-scheme: light)', color: '#F5F2EB' },
  ],
  width: 'device-width',
  initialScale: 1,
};

/** Runs before paint: applies the saved theme and decides whether to play the intro. */
const bootScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem('hk-theme');d.setAttribute('data-theme',t==='light'||t==='dark'?t:'dark');var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r&&location.pathname==='/'&&!localStorage.getItem('hk-intro-seen')){d.setAttribute('data-intro','1');}}catch(e){d.setAttribute('data-theme','dark');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  const plausibleSrc = process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || 'https://plausible.io/js/script.js';
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${serif.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        {children}
        {plausibleDomain ? <Script defer data-domain={plausibleDomain} src={plausibleSrc} strategy="afterInteractive" /> : null}
      </body>
    </html>
  );
}
