import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'NEXORA',
    template: '%s | NEXORA',
  },
  description: 'Discover More. Do More. Your gateway to entertainment, technology, AI and digital resources.',
  keywords: ['streaming', 'drama', 'apps', 'software', 'tools', 'AI', 'developer tools', 'games', 'digital resources'],
  authors: [{ name: 'NEXORA' }],
  creator: 'NEXORA',
  publisher: 'NEXORA',
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'NEXORA',
    title: 'NEXORA - Discover More. Do More.',
    description: 'Your gateway to entertainment, technology, AI and digital resources.',
    images: [
      {
        url: '/og-default.png',
        width: 1200,
        height: 630,
        alt: 'NEXORA',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NEXORA',
    description: 'Discover More. Do More.',
    images: ['/og-default.png'],
    creator: '@nexora',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#090D1A',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased bg-background text-foreground`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}