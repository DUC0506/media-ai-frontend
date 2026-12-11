'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { humanizeBrandValue, humanizeJsonFieldKey } from '@/lib/i18n/human-labels';
import { sanitizeValueJsonForDisplay } from '@/features/brand-brain/lib/brand-brain-schema';

function renderLeaf(val: unknown, locale: string): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return humanizeBrandValue(val, locale);
  if (typeof val === 'boolean') return val ? (locale === 'en' ? 'Yes' : 'Có') : locale === 'en' ? 'No' : 'Không';
  if (typeof val === 'number') return String(val);
  if (Array.isArray(val)) return val.map((item) => renderLeaf(item, locale)).filter(Boolean).join(', ');
  return JSON.stringify(val);
}

export function ReadableJson({
  data,
  className = '',
  hideInternalKeys = true,
}: {
  data: Record<string, unknown> | null | undefined;
  className?: string;
  hideInternalKeys?: boolean;
}) {
  const locale = useLocale();
  if (!data) return null;

  const normalizedData = hideInternalKeys ? sanitizeValueJsonForDisplay(data, false) : data;
  const entries = Object.entries(normalizedData).filter(
    ([, v]) => v !== null && v !== undefined && v !== ''
  );
  if (entries.length === 0) return null;

  if (typeof normalizedData.summary === 'string' && entries.length === 1) {
    return (
      <p className={`whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)] ${className}`}>
        {normalizedData.summary}
      </p>
    );
  }
  if (typeof normalizedData.value === 'string' && entries.length === 1) {
    return (
      <p className={`whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)] ${className}`}>
        {normalizedData.value}
      </p>
    );
  }
  if (typeof normalizedData.body === 'string' && entries.length === 1) {
    return (
      <p className={`whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)] ${className}`}>
        {normalizedData.body}
      </p>
    );
  }

  return (
    <div className={`space-y-2 text-xs leading-relaxed text-[var(--text-primary)] ${className}`}>
      {entries.map(([key, val]) => {
        if (Array.isArray(val)) {
          return (
            <div key={key} className="space-y-1">
              {entries.length > 1 && (
                <p className="font-semibold text-[var(--text-muted)]">
                  {humanizeJsonFieldKey(key, locale)}
                </p>
              )}
              <ul className="list-disc space-y-0.5 pl-4">
                {val.map((item, idx) => (
                  <li key={idx}>{renderLeaf(item, locale)}</li>
                ))}
              </ul>
            </div>
          );
        }

        if (typeof val === 'object') {
          return (
            <div key={key} className="space-y-1 rounded-[10px] bg-[var(--bg-surface)] p-2.5">
              <p className="font-semibold text-[var(--text-muted)]">
                {humanizeJsonFieldKey(key, locale)}
              </p>
              <ReadableJson
                data={val as Record<string, unknown>}
                hideInternalKeys={hideInternalKeys}
              />
            </div>
          );
        }

        return (
          <div key={key}>
            {entries.length > 1 && (
              <span className="font-semibold text-[var(--text-muted)]">
                {humanizeJsonFieldKey(key, locale)}:{' '}
              </span>
            )}
            <span className="whitespace-pre-wrap text-sm text-[var(--text-primary)]">
              {renderLeaf(val, locale)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
