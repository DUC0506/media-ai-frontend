'use client';

import * as React from 'react';
import { Check, Copy, KeyRound, MessageSquare, Unlink } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { humanizeChannel } from '@/lib/i18n/human-labels';
import { useUiStore } from '@/stores/ui.store';
import {
  useIssueChatLinkToken,
  useReconcileDelivery,
  useUnlinkChatIdentity,
  useUpsertChatChannel,
} from '../hooks/use-workflows';
import type { ChannelView, ChatPlatform, IssuedLinkTokenView } from '../types/workflow.types';

export function ChatOpsPanel({ scope }: { scope: BrandScope }) {
  const t = useTranslations('workflows.chatops');
  const locale = useLocale();
  const advancedMode = useUiStore((s) => s.advancedMode);

  const upsertMutation = useUpsertChatChannel(scope.orgId);
  const tokenMutation = useIssueChatLinkToken(scope.orgId);
  const unlinkMutation = useUnlinkChatIdentity(scope.orgId);
  const reconcileMutation = useReconcileDelivery(scope.orgId);

  const [platform, setPlatform] = React.useState<ChatPlatform>('ZALO_OA');
  const [externalChannelId, setExternalChannelId] = React.useState('');
  const [savedChannel, setSavedChannel] = React.useState<ChannelView | null>(null);
  const [issuedToken, setIssuedToken] = React.useState<IssuedLinkTokenView | null>(null);
  const [copiedToken, setCopiedToken] = React.useState(false);
  const [unlinkId, setUnlinkId] = React.useState('');
  const [deliveryId, setDeliveryId] = React.useState('');
  const [deliveryStatus, setDeliveryStatus] = React.useState<string | null>(null);

  const handleSaveChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!externalChannelId.trim()) return;
    try {
      const saved = await upsertMutation.mutateAsync({
        workspaceId: scope.workspaceId,
        platform,
        externalChannelId: externalChannelId.trim(),
      });
      setSavedChannel(saved);
      setExternalChannelId('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleIssueToken = async () => {
    try {
      const token = await tokenMutation.mutateAsync({
        workspaceId: scope.workspaceId,
        platform,
      });
      setIssuedToken(token);
      setCopiedToken(false);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleCopyToken = async () => {
    if (!issuedToken?.rawToken) return;
    try {
      await navigator.clipboard?.writeText(issuedToken.rawToken);
      setCopiedToken(true);
    } catch {
      setCopiedToken(true);
    }
  };

  const handleReconcile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryId.trim()) return;
    try {
      const status = await reconcileMutation.mutateAsync({
        deliveryId: deliveryId.trim(),
        confirmedSent: true,
      });
      setDeliveryStatus(status);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="h-4 w-4 text-[var(--brand-accent)]" />
            {t('channelTitle')}
          </CardTitle>
          <CardDescription>{t('channelDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <form onSubmit={(e) => void handleSaveChannel(e)} className="grid gap-2 sm:grid-cols-3">
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as ChatPlatform)}
              aria-label={t('platformLabel')}
              className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            >
              <option value="ZALO_OA">{humanizeChannel('ZALO_OA', locale)}</option>
              <option value="TELEGRAM">{humanizeChannel('TELEGRAM', locale)}</option>
              <option value="SLACK">{humanizeChannel('SLACK', locale)}</option>
              <option value="TEAMS">{humanizeChannel('TEAMS', locale)}</option>
            </select>
            <Input
              value={externalChannelId}
              onChange={(e) => setExternalChannelId(e.target.value)}
              placeholder={t('externalChannelPlaceholder')}
              className="h-9 text-xs"
              required
            />
            <Button type="submit" variant="primary" size="sm" disabled={upsertMutation.isPending}>
              {t('saveChannelBtn')}
            </Button>
          </form>

          {savedChannel && (
            <div className="flex flex-wrap items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/40 px-3 py-2 text-xs">
              <Badge variant="mint">{humanizeChannel(savedChannel.platform, locale)}</Badge>
              <span className="font-semibold">{savedChannel.externalChannelId}</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="h-4 w-4 text-[var(--brand-accent)]" />
            {t('tokenTitle')}
          </CardTitle>
          <CardDescription>{t('tokenDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            type="button"
            variant="soft"
            size="sm"
            disabled={tokenMutation.isPending}
            onClick={() => void handleIssueToken()}
          >
            <KeyRound className="mr-1.5 h-3.5 w-3.5" />
            {t('issueTokenBtn')}
          </Button>

          {issuedToken && (
            <div className="space-y-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                  {issuedToken.rawToken}
                </p>
                <Button type="button" variant="outline" size="sm" onClick={() => void handleCopyToken()}>
                  {copiedToken ? (
                    <>
                      <Check className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                      {t('copiedTokenMsg')}
                    </>
                  ) : (
                    <>
                      <Copy className="mr-1 h-3.5 w-3.5" />
                      {t('copyTokenBtn')}
                    </>
                  )}
                </Button>
              </div>
              <p className="text-[11px] text-[var(--text-body)]">{t('tokenGuide')}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {advancedMode && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{t('unlinkTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Input
                value={unlinkId}
                onChange={(e) => setUnlinkId(e.target.value)}
                placeholder={t('linkIdPlaceholder')}
                className="h-9 font-mono text-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!unlinkId.trim() || unlinkMutation.isPending}
                onClick={() =>
                  unlinkMutation.mutate(unlinkId.trim(), {
                    onSuccess: () => setUnlinkId(''),
                  })
                }
              >
                <Unlink className="mr-1 h-3.5 w-3.5" />
                {t('unlinkBtn')}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{t('reconcileTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <form onSubmit={(e) => void handleReconcile(e)} className="flex gap-2">
                <Input
                  value={deliveryId}
                  onChange={(e) => setDeliveryId(e.target.value)}
                  placeholder={t('deliveryIdPlaceholder')}
                  className="h-9 font-mono text-xs"
                />
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  disabled={!deliveryId.trim() || reconcileMutation.isPending}
                >
                  {t('reconcileBtn')}
                </Button>
              </form>
              {deliveryStatus && (
                <p className="font-mono text-[11px] text-[var(--text-muted)]">{deliveryStatus}</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
