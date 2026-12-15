'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertCircle, Calendar, CalendarPlus, Clock, ExternalLink, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useMarkReadyToPublish,
  useRecordRightsClearance,
  useRightsClearances,
} from '@/features/approvals/hooks/use-approvals';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import {
  useBrandCreativeItems,
  useCampaigns,
  useCreativeRevisions,
} from '@/features/campaigns/hooks/use-campaigns';
import {
  formatVariantLabel,
  getLatestRevision,
  isChildMediaItem,
} from '@/features/campaigns/lib/studio-item-helpers';
import type { CreativeItem } from '@/features/campaigns/types/campaign.types';
import { inferPublishChannelFromConnector } from '@/features/integrations/data/channel-catalog';
import { useConnections } from '@/features/integrations/hooks/use-integrations';
import { ApiError } from '@/lib/api/api-error';
import {
  humanizeChannel,
  humanizeCreativeStatus,
} from '@/lib/i18n/human-labels';
import { notify } from '@/stores/notification.store';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { useUiStore } from '@/stores/ui.store';
import { useSchedulePublish } from '../hooks/use-publishing';

const KNOWN_PUBLISH_CHANNELS = new Set([
  'FACEBOOK',
  'TIKTOK',
  'INSTAGRAM',
  'ZALO_OA',
  'YOUTUBE',
]);

function normalizePublishChannel(raw?: string | null): string | null {
  if (!raw) return null;
  const upper = raw.trim().toUpperCase();
  if (KNOWN_PUBLISH_CHANNELS.has(upper)) return upper;
  if (upper === 'FB') return 'FACEBOOK';
  if (upper === 'ZALO') return 'ZALO_OA';
  if (upper === 'IG') return 'INSTAGRAM';
  if (upper === 'YT') return 'YOUTUBE';
  return null;
}

function toLocalDateStr(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function toLocalTimeStr(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${min}`;
}

function toLocalDateTimeStr(d: Date): string {
  return `${toLocalDateStr(d)}T${toLocalTimeStr(d)}`;
}

export function SchedulePublishForm({
  scope,
  initialItemId,
  initialScheduledAt,
  initialChannel,
}: {
  scope: BrandScope;
  initialItemId?: string | null;
  initialScheduledAt?: string | null;
  initialChannel?: string | null;
}) {
  const t = useTranslations('calendar.form');
  const locale = useLocale();
  const advancedMode = useUiStore((s) => s.advancedMode);
  const hydrate = useStudioItemsStore((s) => s.hydrate);
  const itemsByCampaign = useStudioItemsStore((s) => s.itemsByCampaign);

  React.useEffect(() => {
    hydrate();
  }, [hydrate]);

  const isEn = locale === 'en';
  const brandItemsQuery = useBrandCreativeItems(scope);
  const campaignsQuery = useCampaigns(scope);
  const campaignNameById = React.useMemo(
    () => new Map((campaignsQuery.data?.content ?? []).map((c) => [c.id, c.name])),
    [campaignsQuery.data?.content]
  );

  const studioItems = React.useMemo(() => {
    const map = new Map<string, CreativeItem>();
    for (const item of brandItemsQuery.data?.content ?? []) {
      if (item.status !== 'ARCHIVED') {
        map.set(item.id, item);
      }
    }
    for (const item of Object.values(itemsByCampaign).flat()) {
      if (item.brandId === scope.brandId && item.status !== 'ARCHIVED') {
        map.set(item.id, item);
      }
    }
    const merged = Array.from(map.values());
    return merged.filter((item) => !isChildMediaItem(item, merged));
  }, [brandItemsQuery.data?.content, itemsByCampaign, scope.brandId]);

  const approvedItems = React.useMemo(
    () => studioItems.filter((it) => it.status === 'APPROVED' || it.status === 'READY_TO_PUBLISH'),
    [studioItems]
  );
  const otherItems = React.useMemo(
    () => studioItems.filter((it) => it.status !== 'APPROVED' && it.status !== 'READY_TO_PUBLISH'),
    [studioItems]
  );

  const connectionsQuery = useConnections(scope.orgId);
  const connections = connectionsQuery.data?.content ?? [];
  const scheduleMutation = useSchedulePublish(scope);
  const markReadyMutation = useMarkReadyToPublish(scope);
  const recordRightsMutation = useRecordRightsClearance(scope);

  const [creativeItemId, setCreativeItemId] = React.useState('');
  const [revisionNo, setRevisionNo] = React.useState(1);
  const [channel, setChannel] = React.useState(() => normalizePublishChannel(initialChannel) ?? '');
  const [connectionId, setConnectionId] = React.useState('');
  const [scheduledLocal, setScheduledLocal] = React.useState(() => {
    if (!initialScheduledAt) return '';
    const d = new Date(initialScheduledAt);
    return Number.isNaN(d.getTime()) ? '' : toLocalDateTimeStr(d);
  });

  React.useEffect(() => {
    if (!initialScheduledAt) return;
    const d = new Date(initialScheduledAt);
    if (!Number.isNaN(d.getTime())) {
      setScheduledLocal((prev) => prev || toLocalDateTimeStr(d));
    }
  }, [initialScheduledAt]);

  React.useEffect(() => {
    const normalized = normalizePublishChannel(initialChannel);
    if (normalized) {
      setChannel((prev) => prev || normalized);
    }
  }, [initialChannel]);
  const [youtubeTitle, setYoutubeTitle] = React.useState('');
  const [youtubePrivacy, setYoutubePrivacy] = React.useState<'private' | 'unlisted' | 'public'>('private');
  const [tiktokPrivacy, setTiktokPrivacy] = React.useState<
    'SELF_ONLY' | 'MUTUAL_FOLLOW_FRIENDS' | 'PUBLIC_TO_EVERYONE'
  >('SELF_ONLY');
  const [tiktokDisableComment, setTiktokDisableComment] = React.useState(false);
  const [tiktokDisableDuet, setTiktokDisableDuet] = React.useState(false);
  const [tiktokDisableStitch, setTiktokDisableStitch] = React.useState(false);

  const matchedInitial =
    initialItemId && studioItems.some((it) => it.id === initialItemId) ? initialItemId : '';
  const defaultItemId = approvedItems[0]?.id || otherItems[0]?.id || '';
  const effectiveItemId = creativeItemId || matchedInitial || defaultItemId;
  const selectedItem = studioItems.find((it) => it.id === effectiveItemId) ?? null;
  const itemChannel = normalizePublishChannel(selectedItem?.channel);
  const effectiveChannel = channel || itemChannel || 'FACEBOOK';

  const matchingConnections = connections.filter(
    (c) => inferPublishChannelFromConnector(c.connectorCode) === effectiveChannel
  );
  const otherConnections = connections.filter(
    (c) => inferPublishChannelFromConnector(c.connectorCode) !== effectiveChannel
  );

  const effectiveConnId =
    connectionId &&
    connections.some((c) => c.id === connectionId) &&
    (matchingConnections.length === 0 || matchingConnections.some((c) => c.id === connectionId))
      ? connectionId
      : (matchingConnections[0]?.id ?? connections[0]?.id ?? '');

  const revisionsQuery = useCreativeRevisions(scope, selectedItem?.id ?? null);
  const revs = revisionsQuery.data ?? [];
  const previewRevision =
    revs.length === 0
      ? null
      : (selectedItem?.approvedRevisionNo
          ? revs.find((r) => r.revisionNo === selectedItem.approvedRevisionNo)
          : undefined) ?? getLatestRevision(revs);

  const payload = previewRevision?.textPayload;
  const rawPreviewCandidate = payload ? (payload.body ?? payload.caption ?? payload.headline) : null;
  const previewText = typeof rawPreviewCandidate === 'string' ? rawPreviewCandidate.trim() : '';

  const rightsQuery = useRightsClearances(
    scope,
    previewRevision?.assetId ?? null,
    previewRevision?.assetVersionNo ?? 1
  );
  const rightsList = rightsQuery.data ?? [];
  const matchingClearance = rightsList.find(
    (c) =>
      c.current &&
      c.status === 'CLEARED' &&
      (c.permittedChannels.length === 0 || c.permittedChannels.includes(effectiveChannel))
  );
  const effectiveRightsClearanceId =
    matchingClearance?.id ?? rightsList.find((c) => c.status === 'CLEARED')?.id ?? null;

  const formatOptionLabel = (it: CreativeItem) => {
    const cName = campaignNameById.get(it.campaignId);
    const campaignPrefix = cName ? `[${cName}] ` : '';
    const variantLabel = formatVariantLabel(it, studioItems, [], locale);
    let dateSuffix = '';
    if (it.createdAt) {
      const parsed = new Date(it.createdAt);
      if (!Number.isNaN(parsed.getTime())) {
        const dd = String(parsed.getDate()).padStart(2, '0');
        const mm = String(parsed.getMonth() + 1).padStart(2, '0');
        const hh = String(parsed.getHours()).padStart(2, '0');
        const min = String(parsed.getMinutes()).padStart(2, '0');
        dateSuffix = ` · ${dd}/${mm} ${hh}:${min}`;
      }
    }
    return `${campaignPrefix}${humanizeChannel(it.channel, locale)} · ${variantLabel}${dateSuffix}`;
  };

  const selectedIsApproved =
    selectedItem?.status === 'APPROVED' || selectedItem?.status === 'READY_TO_PUBLISH';
  const selectedCampaignName = selectedItem ? campaignNameById.get(selectedItem.campaignId) : undefined;

  const handleSelectItem = (id: string) => {
    setCreativeItemId(id);
    setConnectionId('');
    const found = studioItems.find((it) => it.id === id);
    if (found) {
      setRevisionNo(found.approvedRevisionNo ?? found.currentRevisionNo ?? 1);
      setChannel(normalizePublishChannel(found.channel) ?? '');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveItemId || !effectiveConnId) return;
    const revToSend =
      advancedMode
        ? revisionNo
        : selectedItem?.approvedRevisionNo ?? selectedItem?.currentRevisionNo ?? revisionNo;
    const channelOptionsJson =
      effectiveChannel === 'YOUTUBE'
        ? JSON.stringify({
            title: youtubeTitle.trim() || undefined,
            privacyStatus: youtubePrivacy,
          })
        : effectiveChannel === 'TIKTOK'
          ? JSON.stringify({
              privacyLevel: tiktokPrivacy,
              disableComment: tiktokDisableComment,
              disableDuet: tiktokDisableDuet,
              disableStitch: tiktokDisableStitch,
            })
          : undefined;
    const submitSchedule = (overrideClearanceId?: string) =>
      scheduleMutation.mutateAsync({
        creativeItemId: effectiveItemId,
        revisionNo: revToSend,
        channel: effectiveChannel,
        integrationConnectionId: effectiveConnId,
        rightsClearanceId: overrideClearanceId ?? effectiveRightsClearanceId ?? undefined,
        scheduledAt: scheduledLocal ? new Date(scheduledLocal).toISOString() : undefined,
        timezone: 'Asia/Ho_Chi_Minh',
        adaptedPayloadJson: channelOptionsJson,
      });

    const buildPermittedChannels = () =>
      Array.from(
        new Set(
          [
            effectiveChannel,
            selectedItem?.channel,
            'FACEBOOK',
            'TIKTOK',
            'INSTAGRAM',
            'YOUTUBE',
            'ZALO_OA',
          ].filter(Boolean) as string[]
        )
      );

    try {
      await submitSchedule();
    } catch (err) {
      if (
        err instanceof ApiError &&
        /ITEM_NOT_READY_TO_PUBLISH/i.test(err.message) &&
        selectedItem?.status === 'APPROVED'
      ) {
        try {
          let createdClearanceId: string | undefined;
          try {
            await markReadyMutation.mutateAsync({
              itemId: effectiveItemId,
              payload: { revisionNo: revToSend, intendedUsage: 'ORGANIC_SOCIAL' },
            });
          } catch (readyInitialErr) {
            if (
              readyInitialErr instanceof ApiError &&
              /Asset rights clearance (not found|is not effective)/i.test(readyInitialErr.message) &&
              previewRevision?.assetId
            ) {
              const created = await recordRightsMutation.mutateAsync({
                assetId: previewRevision.assetId,
                verNo: previewRevision.assetVersionNo ?? 1,
                payload: {
                  intendedUsage: 'ORGANIC_SOCIAL',
                  status: 'CLEARED',
                  permittedChannels: buildPermittedChannels(),
                  evidenceNotes: 'Confirmed during schedule publish',
                },
              });
              createdClearanceId = created.id;
              await markReadyMutation.mutateAsync({
                itemId: effectiveItemId,
                payload: { revisionNo: revToSend, intendedUsage: 'ORGANIC_SOCIAL' },
              });
            } else {
              throw readyInitialErr;
            }
          }
          await submitSchedule(createdClearanceId);
        } catch (readyErr) {
          const reason = readyErr instanceof ApiError ? readyErr.message : '';
          notify.error(
            t('title'),
            isEn
              ? `Please complete approval in Approvals Inbox before scheduling.${reason ? ` (${reason})` : ''}`
              : `Vui lòng hoàn tất xác nhận trong Hộp thư Duyệt bài trước khi lên lịch.${reason ? ` (${reason})` : ''}`
          );
        }
        return;
      }
      if (
        err instanceof ApiError &&
        /RIGHTS_CLEARANCE_REQUIRED|RIGHTS_EXPIRED/i.test(err.message) &&
        previewRevision?.assetId
      ) {
        try {
          const created = await recordRightsMutation.mutateAsync({
            assetId: previewRevision.assetId,
            verNo: previewRevision.assetVersionNo ?? 1,
            payload: {
              intendedUsage: 'ORGANIC_SOCIAL',
              status: 'CLEARED',
              permittedChannels: buildPermittedChannels(),
              evidenceNotes: 'Confirmed during schedule publish',
            },
          });
          await submitSchedule(created.id);
        } catch (rightsErr) {
          notify.error(
            t('title'),
            rightsErr instanceof ApiError ? rightsErr.message : 'Unable to schedule publish'
          );
        }
        return;
      }
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to schedule publish');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarPlus className="h-4 w-4 text-[var(--brand-accent)]" />
          {t('title')}
        </CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="pub-item" className="text-xs font-medium text-[var(--text-primary)]">
              {t('itemLabel')}
            </label>
            {studioItems.length > 0 ? (
              <div className="space-y-2">
                <select
                  id="pub-item"
                  value={effectiveItemId}
                  onChange={(e) => handleSelectItem(e.target.value)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                >
                  {approvedItems.length > 0 && (
                    <optgroup
                      label={
                        isEn
                          ? `Approved · Ready to publish (${approvedItems.length})`
                          : `Đã duyệt · Sẵn sàng đăng (${approvedItems.length})`
                      }
                    >
                      {approvedItems.map((it) => (
                        <option key={it.id} value={it.id}>
                          {formatOptionLabel(it)}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {otherItems.length > 0 && (
                    <optgroup
                      label={
                        isEn
                          ? `Drafts · Needs approval (${otherItems.length})`
                          : `Bản nháp · Nên duyệt trước (${otherItems.length})`
                      }
                    >
                      {otherItems.map((it) => (
                        <option key={it.id} value={it.id}>
                          {formatOptionLabel(it)}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>

                {selectedItem && (
                  <div className="space-y-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {selectedCampaignName && (
                          <span className="font-semibold text-[var(--text-primary)]">
                            {selectedCampaignName}
                          </span>
                        )}
                        <Badge variant={selectedIsApproved ? 'mint' : 'apricot'}>
                          {humanizeCreativeStatus(selectedItem.status, locale)}
                        </Badge>
                      </div>
                      <Link
                        href={`/campaigns/${selectedItem.campaignId}/studio`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-accent-ink)] hover:underline"
                      >
                        {isEn ? 'Open in Studio' : 'Mở trong Studio'}
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>

                    {revisionsQuery.isLoading ? (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {isEn ? 'Loading preview...' : 'Đang tải xem trước nội dung...'}
                      </p>
                    ) : previewText ? (
                      <p className="line-clamp-3 text-[11px] leading-relaxed text-[var(--text-body)]">
                        {previewText}
                      </p>
                    ) : previewRevision ? (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {isEn
                          ? `Visual creative · v${previewRevision.revisionNo}`
                          : `Thiết kế hình ảnh · v${previewRevision.revisionNo}`}
                      </p>
                    ) : null}

                    {!selectedIsApproved && (
                      <p className="flex items-start gap-1 text-[11px] text-amber-700">
                        <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                        <span>
                          {isEn
                            ? 'This item is still a draft. Approve it in Studio before publishing.'
                            : 'Bài này đang ở trạng thái Bản nháp. Bạn nên duyệt trong Studio trước khi đăng.'}
                        </span>
                      </p>
                    )}

                    {selectedItem.status === 'APPROVED' && (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {isEn
                          ? 'Approved in Studio — will be automatically marked Ready to Publish when scheduling.'
                          : 'Bài đã chốt ở Studio — hệ thống sẽ tự xác nhận Sẵn sàng đăng khi bạn bấm hẹn giờ.'}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : advancedMode ? (
              <Input
                id="pub-item"
                value={creativeItemId}
                onChange={(e) => setCreativeItemId(e.target.value)}
                placeholder={t('itemPlaceholder')}
                className="h-9 font-mono text-xs"
                required
              />
            ) : (
              <div className="space-y-2 rounded-[10px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                <p className="text-[var(--text-body)]">{t('noItemsHint')}</p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/campaigns" className="font-semibold text-[var(--brand-accent-ink)] underline">
                    {t('goCampaignsBtn')}
                  </Link>
                  <Link href="/approvals" className="font-semibold text-[var(--text-primary)] underline">
                    {t('goApprovalsBtn')}
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className={advancedMode ? 'grid grid-cols-2 gap-2' : 'space-y-1'}>
            {advancedMode && (
              <div className="space-y-1">
                <label htmlFor="pub-rev" className="text-xs font-medium text-[var(--text-primary)]">
                  {t('revisionLabel')}
                </label>
                <Input
                  id="pub-rev"
                  type="number"
                  min={1}
                  value={revisionNo}
                  onChange={(e) => setRevisionNo(Math.max(1, Number(e.target.value) || 1))}
                  className="h-9 text-xs"
                />
              </div>
            )}

            <div className="space-y-1">
              <label htmlFor="pub-channel" className="text-xs font-medium text-[var(--text-primary)]">
                {t('channelLabel')}
              </label>
              <select
                id="pub-channel"
                value={effectiveChannel}
                onChange={(e) => {
                  setChannel(e.target.value);
                  setConnectionId('');
                }}
                className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                <option value="FACEBOOK">{humanizeChannel('FACEBOOK', locale)}</option>
                <option value="TIKTOK">{humanizeChannel('TIKTOK', locale)}</option>
                <option value="INSTAGRAM">{humanizeChannel('INSTAGRAM', locale)}</option>
                <option value="ZALO_OA">{humanizeChannel('ZALO_OA', locale)}</option>
                <option value="YOUTUBE">{humanizeChannel('YOUTUBE', locale)}</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="pub-conn" className="text-xs font-medium text-[var(--text-primary)]">
              {t('connectionLabel')}
            </label>
            {connections.length > 0 ? (
              <div className="space-y-1.5">
                <select
                  id="pub-conn"
                  value={effectiveConnId}
                  onChange={(e) => {
                    const nextConnId = e.target.value;
                    setConnectionId(nextConnId);
                    const picked = connections.find((c) => c.id === nextConnId);
                    const inferred = picked
                      ? inferPublishChannelFromConnector(picked.connectorCode)
                      : null;
                    if (inferred) {
                      setChannel(inferred);
                    }
                  }}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                >
                  {matchingConnections.length > 0 && otherConnections.length > 0 ? (
                    <>
                      <optgroup
                        label={
                          isEn
                            ? `Matching (${humanizeChannel(effectiveChannel, locale)})`
                            : `Tài khoản phù hợp (${humanizeChannel(effectiveChannel, locale)})`
                        }
                      >
                        {matchingConnections.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.displayName}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label={isEn ? 'Other channels' : 'Tài khoản kênh khác'}>
                        {otherConnections.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.displayName}
                          </option>
                        ))}
                      </optgroup>
                    </>
                  ) : (
                    connections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.displayName}
                      </option>
                    ))
                  )}
                </select>
                {matchingConnections.length === 0 && (
                  <p className="flex flex-wrap items-center gap-1 text-[11px] text-amber-700">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>
                      {isEn
                        ? `No ${humanizeChannel(effectiveChannel, locale)} account connected yet.`
                        : `Chưa có tài khoản ${humanizeChannel(effectiveChannel, locale)} nào được kết nối.`}
                    </span>
                    <Link
                      href="/channels"
                      className="font-semibold text-[var(--brand-accent-ink)] underline"
                    >
                      {isEn ? 'Connect now' : 'Kết nối ngay'}
                    </Link>
                  </p>
                )}
              </div>
            ) : advancedMode ? (
              <Input
                id="pub-conn"
                value={connectionId}
                onChange={(e) => setConnectionId(e.target.value)}
                placeholder={t('connectionPlaceholder')}
                className="h-9 font-mono text-xs"
                required
              />
            ) : (
              <div className="space-y-1.5 rounded-[10px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                <p className="text-[var(--text-body)]">{t('noConnectionsHint')}</p>
                <Link
                  href="/channels"
                  className="inline-block font-semibold text-[var(--brand-accent-ink)] underline"
                >
                  {t('goIntegrationsBtn')}
                </Link>
              </div>
            )}
          </div>

          {(() => {
            const [scheduledDatePart, scheduledTimePart] = scheduledLocal
              ? scheduledLocal.split('T')
              : ['', ''];
            const now = new Date();
            const todayLocalDate = toLocalDateStr(now);
            const isTodayBefore20 = now.getHours() < 20;

            const applyOffsetHours = (hours: number) => {
              const d = new Date(Date.now() + hours * 3600_000);
              d.setSeconds(0, 0);
              setScheduledLocal(toLocalDateTimeStr(d));
            };

            const applyDayHour = (daysAhead: number, hour: number) => {
              const d = new Date();
              d.setDate(d.getDate() + daysAhead);
              d.setHours(hour, 0, 0, 0);
              setScheduledLocal(toLocalDateTimeStr(d));
            };

            const defaultTimeForDate = (dateStr: string) => {
              if (dateStr === todayLocalDate) {
                const next = new Date(Date.now() + 3600_000);
                next.setMinutes(0, 0, 0);
                return toLocalTimeStr(next);
              }
              return '09:00';
            };

            const handleDateChange = (nextDate: string) => {
              if (!nextDate) {
                setScheduledLocal('');
                return;
              }
              const timeToUse = scheduledTimePart || defaultTimeForDate(nextDate);
              setScheduledLocal(`${nextDate}T${timeToUse}`);
            };

            const handleTimeChange = (nextTime: string) => {
              if (!nextTime) {
                if (scheduledDatePart) {
                  setScheduledLocal(`${scheduledDatePart}T09:00`);
                } else {
                  setScheduledLocal('');
                }
                return;
              }
              const dateToUse = scheduledDatePart || todayLocalDate;
              setScheduledLocal(`${dateToUse}T${nextTime}`);
            };

            const formattedPreview = (() => {
              if (!scheduledLocal) return null;
              const parsed = new Date(scheduledLocal);
              if (Number.isNaN(parsed.getTime())) return null;
              return new Intl.DateTimeFormat(isEn ? 'en-US' : 'vi-VN', {
                weekday: 'short',
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              }).format(parsed);
            })();

            const today20Value = (() => {
              const d = new Date();
              d.setHours(20, 0, 0, 0);
              return toLocalDateTimeStr(d);
            })();
            const tomorrow09Value = (() => {
              const d = new Date();
              d.setDate(d.getDate() + 1);
              d.setHours(9, 0, 0, 0);
              return toLocalDateTimeStr(d);
            })();
            const tomorrow20Value = (() => {
              const d = new Date();
              d.setDate(d.getDate() + 1);
              d.setHours(20, 0, 0, 0);
              return toLocalDateTimeStr(d);
            })();

            const chipClass = (active: boolean) =>
              `cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                active
                  ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)] hover:border-[var(--brand-accent)] hover:text-[var(--text-primary)]'
              }`;

            return (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="pub-date" className="text-xs font-medium text-[var(--text-primary)]">
                    {t('scheduledAtLabel')}
                  </label>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">GMT+7</span>
                </div>

                <div className="space-y-2.5 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setScheduledLocal('')}
                      className={chipClass(!scheduledLocal)}
                    >
                      {isEn ? 'Post now' : 'Đăng ngay'}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyOffsetHours(1)}
                      className={chipClass(false)}
                    >
                      {isEn ? '+1 hour' : '+1 giờ'}
                    </button>
                    {isTodayBefore20 && (
                      <button
                        type="button"
                        onClick={() => applyDayHour(0, 20)}
                        className={chipClass(scheduledLocal === today20Value)}
                      >
                        {isEn ? 'Today 20:00' : '20:00 hôm nay'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => applyDayHour(1, 9)}
                      className={chipClass(scheduledLocal === tomorrow09Value)}
                    >
                      {isEn ? 'Tomorrow 09:00' : '09:00 ngày mai'}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDayHour(1, 20)}
                      className={chipClass(scheduledLocal === tomorrow20Value)}
                    >
                      {isEn ? 'Tomorrow 20:00' : '20:00 ngày mai'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input
                        id="pub-date"
                        aria-label={isEn ? 'Publish date' : 'Ngày đăng'}
                        type="date"
                        min={todayLocalDate}
                        value={scheduledDatePart}
                        onChange={(e) => handleDateChange(e.target.value)}
                        className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-8 pr-2 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                      />
                    </div>
                    <div className="relative">
                      <Clock className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input
                        id="pub-time"
                        aria-label={isEn ? 'Publish time' : 'Giờ đăng'}
                        type="time"
                        value={scheduledTimePart}
                        onChange={(e) => handleTimeChange(e.target.value)}
                        className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-8 pr-2 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                      />
                    </div>
                  </div>

                  {formattedPreview ? (
                    <div className="flex items-center justify-between gap-2 rounded-[8px] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px]">
                      <span className="font-medium text-[var(--text-primary)]">
                        {formattedPreview} (GMT+7)
                      </span>
                      <button
                        type="button"
                        onClick={() => setScheduledLocal('')}
                        className="inline-flex cursor-pointer items-center gap-0.5 text-[11px] font-medium text-[var(--text-muted)] hover:text-rose-600"
                      >
                        <X className="h-3 w-3" />
                        {isEn ? 'Clear' : 'Xóa'}
                      </button>
                    </div>
                  ) : (
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isEn
                        ? 'Leave empty to publish immediately (Asia/Ho_Chi_Minh).'
                        : 'Để trống để đăng ngay (GMT+7 · Asia/Ho_Chi_Minh).'}
                    </p>
                  )}
                </div>
              </div>
            );
          })()}

          {effectiveChannel === 'YOUTUBE' && (
            <div className="space-y-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="space-y-1">
                <label htmlFor="pub-yt-title" className="text-xs font-medium text-[var(--text-primary)]">
                  {t('youtubeTitleLabel')}
                </label>
                <Input
                  id="pub-yt-title"
                  value={youtubeTitle}
                  onChange={(e) => setYoutubeTitle(e.target.value)}
                  placeholder={t('youtubeTitlePlaceholder')}
                  maxLength={100}
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="pub-yt-privacy" className="text-xs font-medium text-[var(--text-primary)]">
                  {t('youtubePrivacyLabel')}
                </label>
                <select
                  id="pub-yt-privacy"
                  value={youtubePrivacy}
                  onChange={(e) =>
                    setYoutubePrivacy(e.target.value as 'private' | 'unlisted' | 'public')
                  }
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
                >
                  <option value="private">{t('youtubePrivacyOptions.private')}</option>
                  <option value="unlisted">{t('youtubePrivacyOptions.unlisted')}</option>
                  <option value="public">{t('youtubePrivacyOptions.public')}</option>
                </select>
              </div>
            </div>
          )}

          {effectiveChannel === 'TIKTOK' && (
            <div className="space-y-2.5 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="space-y-1">
                <label htmlFor="pub-tt-privacy" className="text-xs font-medium text-[var(--text-primary)]">
                  {t('tiktokPrivacyLabel')}
                </label>
                <select
                  id="pub-tt-privacy"
                  value={tiktokPrivacy}
                  onChange={(e) =>
                    setTiktokPrivacy(
                      e.target.value as 'SELF_ONLY' | 'MUTUAL_FOLLOW_FRIENDS' | 'PUBLIC_TO_EVERYONE'
                    )
                  }
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
                >
                  <option value="SELF_ONLY">{t('tiktokPrivacyOptions.selfOnly')}</option>
                  <option value="MUTUAL_FOLLOW_FRIENDS">{t('tiktokPrivacyOptions.friends')}</option>
                  <option value="PUBLIC_TO_EVERYONE">{t('tiktokPrivacyOptions.public')}</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-[var(--text-primary)]">
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={tiktokDisableComment}
                    onChange={(e) => setTiktokDisableComment(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--brand-accent)]"
                  />
                  <span>{t('tiktokDisableComment')}</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={tiktokDisableDuet}
                    onChange={(e) => setTiktokDisableDuet(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--brand-accent)]"
                  />
                  <span>{t('tiktokDisableDuet')}</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={tiktokDisableStitch}
                    onChange={(e) => setTiktokDisableStitch(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--brand-accent)]"
                  />
                  <span>{t('tiktokDisableStitch')}</span>
                </label>
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={
              !effectiveItemId ||
              !effectiveConnId ||
              scheduleMutation.isPending ||
              markReadyMutation.isPending
            }
            className="w-full"
          >
            {t('submitBtn')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
