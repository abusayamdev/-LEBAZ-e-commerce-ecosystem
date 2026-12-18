import type { Metadata } from 'next';
import { Geist, Geist_Mono, Noto_Sans_Bengali } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { DEFAULT_LOCALE, getDictionary } from '@/lib/strings';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

// Bangla glyph coverage for the locale seam (OQ-05 OPEN; default locale bn,
// owner-preferred P-5 PROPOSED). Latin text still renders with Geist first.
const notoSansBengali = Noto_Sans_Bengali({
  variable: '--font-noto-bengali',
  subsets: ['bengali'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const dict = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: {
    default: dict.siteName,
    template: `%s | ${dict.siteName}`,
  },
  description: dict.siteDescription,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      className={`${geistSans.variable} ${geistMono.variable} ${notoSansBengali.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
