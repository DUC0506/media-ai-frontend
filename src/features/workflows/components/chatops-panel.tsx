'use client';

import * as React from 'react';
import { KeyRound, MessageSquare, Unlink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import {
  useIssueChatLinkToken,
  useReconcileDelivery,
  useUnlinkChatIdentity,
  useUpsertChatChannel,
} from '../hooks/use-workflows';
import type { ChannelView, ChatPlatform, IssuedLinkTokenView } from '../types/workflow.types';

export function ChatOpsPanel({ scope }: { scope: BrandScope }) {
  const t = useTranslations('workflows.chatops');
  const upsertMutation = useUpsertChatChannel(scope.orgId);
  const tokenMutation = useIssueChatLinkToken(scope.orgId);
  const unlinkMutation = useUnlinkChatIdentity(scope.orgId);
  const reconcileMutation = useReconcileDelivery(scope.orgId);

  const [platform, setPlatform] = React.useState<ChatPlatform>('ZALO_OA');
  const [externalChannelId, setExternalChannelId] = React.useState('');
  const [savedChannel, setSavedChannel] = React.useState<ChannelView | null>(null);
  const [issuedToken, setIssuedToken] = React.useState<IssuedLinkTokenView | null>(null);
  const [unlinkId, setUnlinkId] = React.useState('');
  const [deliveryId, setDeliveryId] = React.useState('');
  const [deliveryStatus, setDeliveryStatus] = React.useState<string | null>(null);

  const handleSaveChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!externalChannelId.trim()) return;
    const saved = await upsertMutation.mutateAsync({
      workspaceId: scope.workspaceId,
      platform,
      externalChannelId: externalChannelId.trim(),
    });
    setSavedChannel(saved);
    setExternalChannelId('');
  };

  const handleIssueToken = async () => {
    const token = await tokenMutation.mutateAsync({
      workspaceId: scope.workspaceId,
      platform,
    });
    setIssuedToken(token);
  };

  const handleReconcile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryId.trim()) return;
    const status = await reconcileMutation.mutateAsync({
      deliveryId: deliveryId.trim(),
      confirmedSent: true,
    });
    setDeliveryStatus(status);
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
              <option value="ZALO_OA">ZALO_OA</option>
              <option value="TELEGRAM">TELEGRAM</option>
              <option value="SLACK">SLACK</option>
              <option value="TEAMS">TEAMS</option>
            </select>
            <Input
              value={externalChannelId}
              onChange={(e) => setExternalChannelId(e.target.value)}
              placeholder={t('externalChannelPlaceholder')}
              className="h-9 font-mono text-xs"
              required
            />
            <Button type="submit" variant="primary" size="sm" disabled={upsertMutation.isPending}>
              {t('saveChannelBtn')}
            </Button>
          </form>

          {savedChannel && (
            <div className="flex flex-wrap items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/40 px-3 py-2 text-xs">
              <Badge variant="mint">{savedChannel.platform}</Badge>
              <span className="font-mono">{savedChannel.externalChannelId}</span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                webhook: {savedChannel.webhookEndpointId}
              </span>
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
            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs">
              <p className="font-semibold text-[var(--text-primary)]">{issuedToken.rawToken}</p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                id: {issuedToken.tokenId} · exp: {issuedToken.expiresAt}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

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
              onClick={async () => {
                await unlinkMutation.mutateAsync(unlinkId.trim());
                setUnlinkId('');
              }}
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
              <p className="font-mono text-xs text-[var(--text-primary)]">{deliveryStatus}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
