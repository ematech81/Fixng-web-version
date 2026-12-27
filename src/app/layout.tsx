import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { SocketProvider } from '@/context/SocketContext';
import NextTopLoader from 'nextjs-toploader';
import MetaPixel from '@/components/MetaPixel';
import AppDownloadBar from '@/components/shared/AppDownloadBar';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.fixng.com.ng'),
  title: 'FixNG — Find Verified Artisans Near You in Nigeria',
  description:
    'GPS-powered marketplace connecting customers with verified plumbers, electricians, lawyers, engineers and more across Nigeria.',
  keywords: 'artisan, Nigeria, plumber, electrician, carpenter, FixNG, handyman',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/icons/icon-192.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#2563EB',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-on-surface overflow-x-hidden">
        <NextTopLoader color="#2563EB" height={3} showSpinner={false} />
        <AppDownloadBar />
        <MetaPixel />
        <AuthProvider>
          <SocketProvider>
            {children}
          </SocketProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
