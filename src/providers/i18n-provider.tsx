'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  useTransition,
  type ReactNode,
} from 'react';
import { NextIntlClientProvider, type AbstractIntlMessages } from 'next-intl';
import { useRouter } from 'next/navigation';
import { setLocaleCookie } from '@/i18n/actions';
import { DEFAULT_LOCALE, LOCALES, LOCALE_COOKIE_NAME, type Locale } from '@/i18n/config';
import enMessages from '../../messages/en.json';
import viMessages from '../../messages/vi.json';

const messagesMap: Record<Locale, AbstractIntlMessages> = {
  vi: viMessages,
  en: enMessages,
};

interface I18nContextValue {
  locale: Locale;
  setLocale: (nextLocale: Locale) => Promise<void>;
  isPending: boolean;
  locales: readonly Locale[];
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}

export function useLanguage(): I18nContextValue {
  return useI18n();
}

interface I18nProviderProps {
  children: ReactNode;
  initialLocale?: Locale;
  initialMessages?: AbstractIntlMessages;
}

export function I18nProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
  initialMessages,
}: I18nProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const setLocale = useCallback(
    async (nextLocale: Locale) => {
      if (nextLocale === locale || !LOCALES.includes(nextLocale)) return;

      setLocaleState(nextLocale);

      if (typeof document !== 'undefined') {
        document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
      }

      startTransition(async () => {
        try {
          await setLocaleCookie(nextLocale);
        } catch {
          // Client cookie is already updated
        }
        router.refresh();
      });
    },
    [locale, router]
  );

  const activeMessages = messagesMap[locale] || initialMessages || viMessages;

  return (
    <I18nContext.Provider
      value={{
        locale,
        setLocale,
        isPending,
        locales: LOCALES,
      }}
    >
      <NextIntlClientProvider
        locale={locale}
        messages={activeMessages}
        timeZone="Asia/Ho_Chi_Minh"
      >
        {children}
      </NextIntlClientProvider>
    </I18nContext.Provider>
  );
}
