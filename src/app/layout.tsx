import type { Metadata } from 'next';
import type { AbstractIntlMessages } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { siteConfig } from '@/config/site.config';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/config';
import { AppProviders } from '@/providers/app-providers';
import { I18nProvider } from '@/providers/i18n-provider';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let locale: Locale = DEFAULT_LOCALE;
  let messages: AbstractIntlMessages | undefined;

  try {
    locale = (await getLocale()) as Locale;
    messages = (await getMessages()) as AbstractIntlMessages;
  } catch {
    locale = DEFAULT_LOCALE;
  }

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`dark ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className={`${inter.className} min-h-screen flex flex-col antialiased font-sans`}>
        <I18nProvider initialLocale={locale} initialMessages={messages}>
          <AppProviders>{children}</AppProviders>
        </I18nProvider>
      </body>
    </html>
  );
}
