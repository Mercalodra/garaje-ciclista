import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Inter } from 'next/font/google';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import { GarageProvider } from '@/context/GarageContext';
import { ServiceWorkerRegistrar } from '@/components/layout/ServiceWorkerRegistrar';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-barlow',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Garaje Ciclista · Ruta & MTB',
  description:
    'Tu centro de control ciclista: mantenimiento automático, importador GPX, integración Strava, presión PSI, nutrición y diario de rodadas.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Garaje Ciclista',
  },
  icons: {
    icon: '/icon-192.svg',
    apple: '/icon-192.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#0B0D10',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${inter.variable} ${barlow.variable}`}>
      <body className="font-sans bg-carbon-950 text-slate-100 min-h-screen">
        <ServiceWorkerRegistrar />
        <GarageProvider>{children}</GarageProvider>
      </body>
    </html>
  );
}
