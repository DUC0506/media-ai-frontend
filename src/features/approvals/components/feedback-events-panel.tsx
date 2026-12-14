'use client';

import * as React from 'react';
import { MessageSquarePlus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { humanizeFeedbackEventType } from '@/lib/i18n/human-labels';
import { useFeedbackEvents, useRecordFeedbackEvent } from '../hooks/use-approvals';
import type { FeedbackEventType } from '../types/approval.types';

export function FeedbackEventsPanel({ scope }: { scope: BrandScope }) {
  const t = useTranslations('approvals.feedback');
  const locale = useLocale();
  const [filterType, setFilterType] = React.useState<FeedbackEventType | ''>('');
  const [eventType, setEventType] = React.useState<FeedbackEventType>('REVISION_REQUEST');
  const [reasonTagsInput, setReasonTagsInput] = React.useState('');
  const [reasonText, setReasonText] = React.useState('');

  const eventsQuery = useFeedbackEvents(scope.orgId, {
    brandId: scope.brandId,
    eventType: filterType,
    page: 0,
    size: 20,
  });
  const recordMutation = useRecordFeedbackEvent(scope);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const reasonTags = reasonTagsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await recordMutation.mutateAsync({
        eventType,
        reasonTags: reasonTags.length > 0 ? reasonTags : undefined,
        reasonText: reasonText.trim() || undefined,
      });
      setReasonText('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const events = eventsQuery.data?.content ?? [];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquarePlus className="h-4 w-4 text-[var(--brand-accent)]" />
            {t('title')}
          </CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
          >
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="fb-type" className="text-xs font-medium text-[var(--text-primary)]">
                  {t('typeLabel')}
                </label>
                <select
                  id="fb-type"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as FeedbackEventType)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
                >
                  <option value="APPROVE">{humanizeFeedbackEventType('APPROVE', locale)}</option>
                  <option value="REJECT">{humanizeFeedbackEventType('REJECT', locale)}</option>
                  <option value="REVISION_REQUEST">
                    {humanizeFeedbackEventType('REVISION_REQUEST', locale)}
                  </option>
                  <option value="COMMENT">{humanizeFeedbackEventType('COMMENT', locale)}</option>
                  <option value="EDIT">{humanizeFeedbackEventType('EDIT', locale)}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="fb-tags" className="text-xs font-medium text-[var(--text-primary)]">
                  {t('tagsLabel')}
                </label>
                <Input
                  id="fb-tags"
                  value={reasonTagsInput}
                  onChange={(e) => setReasonTagsInput(e.target.value)}
                  placeholder={t('tagsPlaceholder')}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <textarea
              rows={2}
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              placeholder={t('reasonPlaceholder')}
              className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs text-[var(--text-primary)]"
            />

            <Button type="submit" variant="primary" size="sm" disabled={recordMutation.isPending}>
              {t('submitBtn')}
            </Button>
          </form>

          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t('feedTitle')}
            </h3>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as FeedbackEventType | '')}
              aria-label={t('filterLabel')}
              className="h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
            >
              <option value="">{t('allTypes')}</option>
              <option value="APPROVE">{humanizeFeedbackEventType('APPROVE', locale)}</option>
              <option value="REJECT">{humanizeFeedbackEventType('REJECT', locale)}</option>
              <option value="REVISION_REQUEST">
                {humanizeFeedbackEventType('REVISION_REQUEST', locale)}
              </option>
              <option value="COMMENT">{humanizeFeedbackEventType('COMMENT', locale)}</option>
              <option value="EDIT">{humanizeFeedbackEventType('EDIT', locale)}</option>
            </select>
          </div>

          {events.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">{t('empty')}</p>
          ) : (
            <div className="space-y-2">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={ev.eventType === 'APPROVE' ? 'mint' : 'apricot'}>
                      {humanizeFeedbackEventType(ev.eventType, locale)}
                    </Badge>
                    {ev.reasonTags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px]">
                        {tag.replace(/_/g, ' ')}
                      </Badge>
                    ))}
                  </div>
                  {ev.reasonText && (
                    <p className="mt-1.5 text-[var(--text-primary)]">{ev.reasonText}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
