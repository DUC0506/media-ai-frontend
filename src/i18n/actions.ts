'use server';

import { cookies } from 'next/headers';
import { LOCALE_COOKIE_NAME, LOCALES, type Locale } from './config';

export async function setLocaleCookie(locale: Locale): Promise<void> {
  if (!LOCALES.includes(locale)) return;
  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE_NAME, locale, {
    path: '/',
    maxAge: 365 * 24 * 60 * 60,
    sameSite: 'lax',
  });
}
