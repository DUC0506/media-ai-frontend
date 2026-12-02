export function formatDate(
  date: Date | string | number,
  locale = 'vi',
  options?: Intl.DateTimeFormatOptions
): string {
  const parsed = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  const intlLocale = locale === 'en' ? 'en-US' : 'vi-VN';
  const defaultOptions: Intl.DateTimeFormatOptions = options || {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  };

  return new Intl.DateTimeFormat(intlLocale, defaultOptions).format(parsed);
}

export function formatDateTime(date: Date | string | number, locale = 'vi'): string {
  return formatDate(date, locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatNumber(
  num: number,
  locale = 'vi',
  options?: Intl.NumberFormatOptions
): string {
  const intlLocale = locale === 'en' ? 'en-US' : 'vi-VN';
  return new Intl.NumberFormat(intlLocale, options).format(num);
}
