import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PwaRegister from '@/components/PwaRegister';

export const metadata: Metadata = {
  title: 'Family Web',
  description: 'A secure family network for members, stories, events, gallery, and family tree.',
  manifest: '/manifest.webmanifest',
  applicationName: 'Family Web',
  appleWebApp: {
    capable: true,
    title: 'Family Web',
    statusBarStyle: 'black-translucent'
  },
  formatDetection: {
    telephone: false
  },
  icons: {
    icon: '/icons/icon.svg',
    apple: '/icons/icon.svg'
  }
};

export const viewport = {
  themeColor: '#063f32',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover'
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans text-slate-950">
        <PwaRegister />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
