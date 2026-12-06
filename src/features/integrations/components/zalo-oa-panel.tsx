'use client';

import * as React from 'react';
import { MessageCircle, Send, Trash2, UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useDispatchZaloApprovalCard,
  useLinkZaloIdentity,
  useUnlinkZaloIdentity,
  useUpsertZaloOaConfig,
  useZaloIdentities,
} from '../hooks/use-integrations';
import type { DispatchApprovalCardResult, ZaloOaConfigView } from '../types/integration.types';

export function ZaloOaPanel({
  orgId,
  workspaceId,
  brandId,
}: {
  orgId: string;
  workspaceId: string | null;
  brandId: string | null;
}) {
  const t = useTranslations('integrations.zalo');
  const identitiesQuery = useZaloIdentities(orgId);
  const upsertConfigMutation = useUpsertZaloOaConfig(orgId);
  const linkMutation = useLinkZaloIdentity(orgId);
  const unlinkMutation = useUnlinkZaloIdentity(orgId);
  const dispatchMutation = useDispatchZaloApprovalCard(orgId, workspaceId, brandId);

  const [oaId, setOaId] = React.useState('');
  const [appId, setAppId] = React.useState('');
  const [appSecret, setAppSecret] = React.useState('');
  const [accessToken, setAccessToken] = React.useState('');
  const [savedConfig, setSavedConfig] = React.useState<ZaloOaConfigView | null>(null);

  const [zaloUserId, setZaloUserId] = React.useState('');
  const [targetUserId, setTargetUserId] = React.useState('');

  const [approvalStepId, setApprovalStepId] = React.useState('');
  const [cardTargetUserId, setCardTargetUserId] = React.useState('');
  const [cardTitle, setCardTitle] = React.useState('');
  const [dispatchResult, setDispatchResult] = React.useState<DispatchApprovalCardResult | null>(
    null
  );

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oaId.trim() || !appId.trim()) return;
    const saved = await upsertConfigMutation.mutateAsync({
      oaId: oaId.trim(),
      appId: appId.trim(),
      appSecret: appSecret.trim() || undefined,
      accessToken: accessToken.trim() || undefined,
    });
    setSavedConfig(saved);
  };

  const handleLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!zaloUserId.trim()) return;
    await linkMutation.mutateAsync({
      zaloUserId: zaloUserId.trim(),
      userId: targetUserId.trim() || undefined,
    });
    setZaloUserId('');
    setTargetUserId('');
  };

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvalStepId.trim() || !cardTargetUserId.trim() || !workspaceId || !brandId) return;
    const res = await dispatchMutation.mutateAsync({
      approvalStepId: approvalStepId.trim(),
      targetUserId: cardTargetUserId.trim(),
      title: cardTitle.trim() || undefined,
    });
    setDispatchResult(res);
  };

  const identities = identitiesQuery.data ?? [];

  return (
    <div className="space-y-4">
      {/* OA Config */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageCircle className="h-4 w-4 text-[var(--brand-accent)]" />
            {t('configTitle')}
          </CardTitle>
          <CardDescription>{t('configDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <form onSubmit={(e) => void handleSaveConfig(e)} className="space-y-2.5">
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                value={oaId}
                onChange={(e) => setOaId(e.target.value)}
                placeholder={t('oaIdPlaceholder')}
                className="h-9 font-mono text-xs"
                required
              />
              <Input
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                placeholder={t('appIdPlaceholder')}
                className="h-9 font-mono text-xs"
                required
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                type="password"
                value={appSecret}
                onChange={(e) => setAppSecret(e.target.value)}
                placeholder={t('appSecretPlaceholder')}
                className="h-9 text-xs"
              />
              <Input
                type="password"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                placeholder={t('accessTokenPlaceholder')}
                className="h-9 text-xs"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={upsertConfigMutation.isPending}
            >
              {t('saveConfigBtn')}
            </Button>
          </form>

          {savedConfig && (
            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/40 px-3 py-2 text-xs">
              {t('configSavedMsg', { oaId: savedConfig.oaId })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* User Identity Link */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('identitiesTitle')}</CardTitle>
          <CardDescription>{t('identitiesDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <form onSubmit={(e) => void handleLink(e)} className="grid gap-2 sm:grid-cols-3">
            <Input
              value={zaloUserId}
              onChange={(e) => setZaloUserId(e.target.value)}
              placeholder={t('zaloUserIdPlaceholder')}
              className="h-9 font-mono text-xs"
              required
            />
            <Input
              value={targetUserId}
              onChange={(e) => setTargetUserId(e.target.value)}
              placeholder={t('userIdPlaceholder')}
              className="h-9 font-mono text-xs"
            />
            <Button type="submit" variant="soft" size="sm" disabled={linkMutation.isPending}>
              <UserPlus className="mr-1.5 h-3.5 w-3.5" />
              {t('linkBtn')}
            </Button>
          </form>

          {identities.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">{t('noIdentities')}</p>
          ) : (
            <div className="space-y-2">
              {identities.map((idLink) => (
                <div
                  key={idLink.id}
                  className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold">{idLink.zaloUserId}</span>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      user: {idLink.userId}
                    </Badge>
                    <Badge variant={idLink.active ? 'mint' : 'outline'}>
                      {idLink.active ? 'ACTIVE' : 'REVOKED'}
                    </Badge>
                  </div>
                  <button
                    type="button"
                    aria-label={t('unlinkBtn')}
                    disabled={unlinkMutation.isPending}
                    onClick={() => void unlinkMutation.mutateAsync(idLink.userId)}
                    className="rounded p-1 text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dispatch Approval Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('dispatchTitle')}</CardTitle>
          <CardDescription>{t('dispatchDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <form onSubmit={(e) => void handleDispatch(e)} className="grid gap-2 sm:grid-cols-4">
            <Input
              value={approvalStepId}
              onChange={(e) => setApprovalStepId(e.target.value)}
              placeholder={t('stepIdPlaceholder')}
              className="h-9 font-mono text-xs"
              required
            />
            <Input
              value={cardTargetUserId}
              onChange={(e) => setCardTargetUserId(e.target.value)}
              placeholder={t('targetUserPlaceholder')}
              className="h-9 font-mono text-xs"
              required
            />
            <Input
              value={cardTitle}
              onChange={(e) => setCardTitle(e.target.value)}
              placeholder={t('cardTitlePlaceholder')}
              className="h-9 text-xs"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!workspaceId || !brandId || dispatchMutation.isPending}
            >
              <Send className="mr-1.5 h-3.5 w-3.5" />
              {t('dispatchBtn')}
            </Button>
          </form>

          {dispatchResult && (
            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/40 px-3 py-2 font-mono text-xs">
              Notification: {dispatchResult.notificationId} · Job: {dispatchResult.asyncJobId}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
