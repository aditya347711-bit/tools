import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/noto-sans';
import '../styles/tokens.css';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getSiteOrigin } from '../utils/site-url';

const siteOrigin = getSiteOrigin();

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  applicationName: 'ToolBox',
  title: {
    default: 'ToolBox — 548+ Free Offline Browser Tools',
    template: '%s'
  },
  description:
    'Images, PDFs, data, code, files, security, audio/video, and LaTeX processed 100% locally in your browser. Zero uploads, zero tracking.',
  keywords: [
    'free online tools',
    'offline browser tools',
    'pdf tools online',
    'image converter online',
    'json formatter',
    'base64 encoder',
    'qr code generator',
    'latex editor online',
    'privacy first web tools'
  ],
  authors: [{ name: 'Vishal Arora', url: 'https://x.com/arorabuilds' }],
  creator: '@arorabuilds',
  publisher: 'ToolBox',
  category: 'Utilities',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1
    }
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icon.svg', type: 'image/svg+xml' }
    ]
  }
};

const themeBootScript = `(function(){try{var t=localStorage.getItem('jk_theme');var d=t==='dark'||(t==='system'&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';document.documentElement.dataset.theme=d;var seg=location.pathname.split('/').filter(Boolean)[0];var rtl={ar:1,ur:1};var locs={zh:1,ja:1,es:1,fr:1,de:1,hi:1,pt:1,ru:1,te:1,ta:1,pl:1,nl:1,kn:1,vi:1,id:1,ur:1,bho:1,mai:1,ko:1,bn:1,ar:1};if(seg&&locs[seg]){document.documentElement.lang=seg;document.documentElement.dir=rtl[seg]?'rtl':'ltr';}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
