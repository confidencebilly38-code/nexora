import { APP_NAME, APP_SLOGAN, APP_DESCRIPTION, MAIN_CATEGORIES } from '@/lib/utils/constants';

export const siteConfig = {
  name: APP_NAME,
  slogan: APP_SLOGAN,
  description: APP_DESCRIPTION,
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  ogImage: '/og-default.png',
  links: {
    twitter: 'https://twitter.com/nexora',
    github: 'https://github.com/confidencebilly38-code/nexora',
    discord: 'https://discord.gg/nexora',
  },
  mainCategories: MAIN_CATEGORIES,
};

export const metadata = {
  title: {
    default: APP_NAME,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  keywords: [
    'streaming',
    'drama',
    'apps',
    'software',
    'tools',
    'AI',
    'developer tools',
    'games',
    'digital resources',
  ],
  authors: [{ name: APP_NAME }],
  creator: APP_NAME,
  publisher: APP_NAME,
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
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    siteName: APP_NAME,
    title: APP_NAME,
    description: APP_DESCRIPTION,
    images: [
      {
        url: '/og-default.png',
        width: 1200,
        height: 630,
        alt: APP_NAME,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: APP_NAME,
    description: APP_DESCRIPTION,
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