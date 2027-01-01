import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import NewYear2027Intro from './new-year-2027';

export const metadata: Metadata = {
  title: 'Tharaka Viraj Chathuranga | Cybersecurity, AI & Hardware',
  description: 'Tharaka Viraj Chathuranga — cybersecurity practice, full-stack AI applications, hardware diagnostics, embedded systems and local AI automation in Kegalle, Sri Lanka.',
  applicationName: 'THARAKA PORTFOLIO',
  metadataBase: new URL('https://tharaka-portfolio.pages.dev'),
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Tharaka Viraj Chathuranga | Engineering Portfolio',
    description: 'Cybersecurity · Full-Stack AI · Hardware · Local AI',
    url: 'https://tharaka-portfolio.pages.dev',
    siteName: 'THARAKA PORTFOLIO',
    type: 'website',
    locale: 'en_US',
    images: ['/profile.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tharaka Viraj Chathuranga | Engineering Portfolio',
    description: 'Cybersecurity · Full-Stack AI · Hardware · Local AI',
    images: ['/profile.png'],
  },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#070b12', colorScheme: 'dark' };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body><NewYear2027Intro />{children}</body></html>;
}
