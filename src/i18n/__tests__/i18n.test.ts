import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, LOCALE_COOKIE_NAME, LOCALE_LABELS, LOCALES } from '@/i18n/config';
import { formatDate, formatNumber } from '@/lib/utils/format-date';

function collectLeafKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      keys.push(...collectLeafKeys(value as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

describe('i18n configuration & message parity', () => {
  it('enforces Vietnamese as default locale with English support', () => {
    expect(DEFAULT_LOCALE).toBe('vi');
    expect(Array.from(LOCALES)).toEqual(['vi', 'en']);
    expect(LOCALE_COOKIE_NAME).toBe('NEXT_LOCALE');
    expect(LOCALE_LABELS.vi.label).toBe('VI');
    expect(LOCALE_LABELS.en.label).toBe('EN');
  });

  it('maintains identical translation key parity between messages/vi.json and messages/en.json', () => {
    const viPath = path.resolve(process.cwd(), 'messages/vi.json');
    const enPath = path.resolve(process.cwd(), 'messages/en.json');

    const viData = JSON.parse(fs.readFileSync(viPath, 'utf-8')) as Record<string, unknown>;
    const enData = JSON.parse(fs.readFileSync(enPath, 'utf-8')) as Record<string, unknown>;

    const viKeys = collectLeafKeys(viData).sort();
    const enKeys = collectLeafKeys(enData).sort();

    expect(viKeys).toEqual(enKeys);
    expect(viKeys).toContain('common.appName');
    expect(viKeys).toContain('health.statusOnline');
  });

  it('formats dates and numbers cleanly across locales', () => {
    const sampleDate = new Date('2026-12-01T10:00:00Z');
    expect(formatDate(sampleDate, 'vi').length).toBeGreaterThan(0);
    expect(formatDate(sampleDate, 'en')).toContain('2026');
    expect(formatNumber(12500, 'en')).toBe('12,500');
  });
});
