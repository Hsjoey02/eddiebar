import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import '../globals.css';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

import { getSiteSettings } from '@/lib/settings';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: `${settings.name} | Roppongi`,
    description: settings.description,
  };
}

import { WebVitals } from '@/components/ui/web-vitals';
import { MotionProvider } from '@/components/providers/motion-provider';

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!(routing.locales as readonly string[]).includes(locale)) {
    notFound();
  }

  const messages = await getMessages({ locale });
  const settings = await getSiteSettings();

  return (
    <html lang={locale} className={`${inter.variable} ${playfair.variable} dark`}>
      <body className="antialiased bg-zinc-950 text-zinc-200 flex flex-col min-h-screen">
        <WebVitals />
        <NextIntlClientProvider messages={messages}>
          <MotionProvider>
            <Navbar siteName={settings.name} />
            <main className="flex-1 w-full">
              {children}
            </main>
            <Footer settings={settings} />
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
