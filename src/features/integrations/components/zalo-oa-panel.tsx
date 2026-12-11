'use client';

import * as React from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  HelpCircle,
  MessageCircle,
  Send,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MorningPanel } from '@/components/ui/morning-panel';
import { StepBars } from '@/components/ui/step-bars';
import { envConfig } from '@/config/env.config';
import { useOrgMembers } from '@/features/settings/team/hooks/use-team';
import { useAuthStore } from '@/stores/auth.store';
import { notify } from '@/stores/notification.store';
import { useUiStore } from '@/stores/ui.store';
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
  const tCommon = useTranslations('common');
  const advancedMode = useUiStore((s) => s.advancedMode);
  const currentUser = useAuthStore((s) => s.user);

  const identitiesQuery = useZaloIdentities(orgId);
  const upsertConfigMutation = useUpsertZaloOaConfig(orgId);
  const linkMutation = useLinkZaloIdentity(orgId);
  const unlinkMutation = useUnlinkZaloIdentity(orgId);
  const dispatchMutation = useDispatchZaloApprovalCard(orgId, workspaceId, brandId);

  const [oaId, setOaId] = React.useState('');
  const [appId, setAppId] = React.useState('');
  const [appSecret, setAppSecret] = React.useState('');
  const [accessToken, setAccessToken] = React.useState('');
  const [showAppSecret, setShowAppSecret] = React.useState(false);
  const [showAccessToken, setShowAccessToken] = React.useState(false);
  const [savedConfig, setSavedConfig] = React.useState<ZaloOaConfigView | null>(null);
  const [showSetupGuide, setShowSetupGuide] = React.useState(true);
  const [copiedWebhook, setCopiedWebhook] = React.useState(false);

  const [linkTarget, setLinkTarget] = React.useState<'self' | 'member'>('self');
  const [zaloUserId, setZaloUserId] = React.useState('');
  const [targetUserId, setTargetUserId] = React.useState('');
  const [showZaloUserHelp, setShowZaloUserHelp] = React.useState(false);

  const [approvalStepId, setApprovalStepId] = React.useState('');
  const [cardTargetUserId, setCardTargetUserId] = React.useState('');
  const [cardTitle, setCardTitle] = React.useState('');
  const [dispatchResult, setDispatchResult] = React.useState<DispatchApprovalCardResult | null>(
    null
  );

  // Lazy-load team members only if user chooses to link a different teammate
  const membersQuery = useOrgMembers(orgId, linkTarget === 'member');
  const members = membersQuery.data?.content ?? [];

  const identities = identitiesQuery.data ?? [];
  const step1Done = Boolean(savedConfig) || identities.length > 0;
  const step2Done = identities.length > 0;
  const completedSteps = (step1Done ? 1 : 0) + (step2Done ? 1 : 0);

  const zaloWebhookUrl = `${envConfig.apiBaseUrl}/webhooks/inbound/zalo/${orgId}`;

  const handleCopyWebhook = async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(zaloWebhookUrl);
      setCopiedWebhook(true);
      notify.success(t('webhookCopied'));
      setTimeout(() => setCopiedWebhook(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oaId.trim() || !appId.trim()) return;
    try {
      const saved = await upsertConfigMutation.mutateAsync({
        oaId: oaId.trim(),
        appId: appId.trim(),
        appSecret: appSecret.trim() || undefined,
        accessToken: accessToken.trim() || undefined,
      });
      setSavedConfig(saved);
      setShowSetupGuide(false);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!zaloUserId.trim()) return;
    try {
      await linkMutation.mutateAsync({
        zaloUserId: zaloUserId.trim(),
        userId: linkTarget === 'member' && targetUserId.trim() ? targetUserId.trim() : undefined,
      });
      setZaloUserId('');
      setTargetUserId('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvalStepId.trim() || !cardTargetUserId.trim() || !workspaceId || !brandId) return;
    try {
      const res = await dispatchMutation.mutateAsync({
        approvalStepId: approvalStepId.trim(),
        targetUserId: cardTargetUserId.trim(),
        title: cardTitle.trim() || undefined,
      });
      setDispatchResult(res);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  return (
    <div className="space-y-5">
      {/* Friendly Overview & Preview Banner */}
      <MorningPanel className="p-5 sm:p-7">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-7">
            <Badge variant="pill" showDiamond>
              {t('heroBadge')}
            </Badge>
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('heroTitle')}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-body)]">{t('heroDesc')}</p>

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
                <span>{t('progressLabel', { completed: completedSteps, total: 2 })}</span>
              </div>
              <StepBars
                total={2}
                completed={completedSteps}
                ariaLabel={t('progressLabel', { completed: completedSteps, total: 2 })}
              />
              <div className="flex flex-wrap gap-2 pt-1">
                <Badge variant={step1Done ? 'mint' : 'pill'}>
                  {step1Done ? '✓ ' : '1. '}
                  {t('step1Short')}
                </Badge>
                <Badge variant={step2Done ? 'mint' : 'pill'}>
                  {step2Done ? '✓ ' : '2. '}
                  {t('step2Short')}
                </Badge>
              </div>
            </div>
          </div>

          {/* Drawn Mini Zalo Approval Card Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-ink-card">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {t('previewHeader')}
                </span>
                <Badge variant="apricot">{t('previewStatus')}</Badge>
              </div>
              <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                {t('previewSampleTitle')}
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {t('previewSampleSubtitle')}
              </p>
              <div className="mt-3 flex gap-2">
                <span className="inline-flex flex-1 items-center justify-center rounded-[10px] bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary-foreground)]">
                  {t('previewApproveBtn')}
                </span>
                <span className="inline-flex flex-1 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--text-body)]">
                  {t('previewRejectBtn')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </MorningPanel>

      {/* Step 1: OA Config */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge variant={step1Done ? 'mint' : 'primary'}>1</Badge>
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageCircle className="h-4 w-4 text-[var(--brand-accent)]" />
                {t('configTitle')}
              </CardTitle>
            </div>

            <button
              type="button"
              onClick={() => setShowSetupGuide((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{t('guideToggle')}</span>
              {showSetupGuide ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
          <CardDescription>{t('configDesc')}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {showSetupGuide && (
            <div className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-sage)]/55 p-4 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">{t('guideTitle')}</p>
              <ol className="list-decimal space-y-1.5 pl-4 text-[var(--text-body)]">
                <li>{t('guideStep1')}</li>
                <li>{t('guideStep2')}</li>
                <li>{t('guideStep3')}</li>
              </ol>

              <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {t('webhookLabel')}
                  </span>
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    className="h-7 px-2.5 text-[11px]"
                    onClick={() => void handleCopyWebhook()}
                  >
                    {copiedWebhook ? (
                      <Check className="mr-1 h-3 w-3" />
                    ) : (
                      <Copy className="mr-1 h-3 w-3" />
                    )}
                    {tCommon('copy')}
                  </Button>
                </div>
                <p className="mt-1 break-all font-mono text-[11px] text-[var(--text-muted)]">
                  {zaloWebhookUrl}
                </p>
              </div>
            </div>
          )}

          <form onSubmit={(e) => void handleSaveConfig(e)} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="zalo-oa-id"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {t('oaIdLabel')}
                </label>
                <Input
                  id="zalo-oa-id"
                  value={oaId}
                  onChange={(e) => setOaId(e.target.value)}
                  placeholder={t('oaIdPlaceholder')}
                  className="h-9 font-mono text-xs"
                  required
                />
                <p className="text-[11px] text-[var(--text-muted)]">{t('oaIdHelp')}</p>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="zalo-app-id"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {t('appIdLabel')}
                </label>
                <Input
                  id="zalo-app-id"
                  value={appId}
                  onChange={(e) => setAppId(e.target.value)}
                  placeholder={t('appIdPlaceholder')}
                  className="h-9 font-mono text-xs"
                  required
                />
                <p className="text-[11px] text-[var(--text-muted)]">{t('appIdHelp')}</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="zalo-app-secret"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {t('appSecretLabel')}
                </label>
                <div className="relative">
                  <Input
                    id="zalo-app-secret"
                    type={showAppSecret ? 'text' : 'password'}
                    value={appSecret}
                    onChange={(e) => setAppSecret(e.target.value)}
                    placeholder={t('appSecretPlaceholder')}
                    className="h-9 pr-9 text-xs"
                  />
                  <button
                    type="button"
                    aria-label={showAppSecret ? t('hideField') : t('showField')}
                    onClick={() => setShowAppSecret((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {showAppSecret ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="zalo-access-token"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {t('accessTokenLabel')}
                </label>
                <div className="relative">
                  <Input
                    id="zalo-access-token"
                    type={showAccessToken ? 'text' : 'password'}
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    placeholder={t('accessTokenPlaceholder')}
                    className="h-9 pr-9 text-xs"
                  />
                  <button
                    type="button"
                    aria-label={showAccessToken ? t('hideField') : t('showField')}
                    onClick={() => setShowAccessToken((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {showAccessToken ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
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
            <div className="flex items-center gap-2 rounded-[10px] border border-[var(--surface-mint-deep)]/40 bg-[var(--surface-mint)]/45 px-3 py-2 text-xs font-medium text-[var(--text-primary)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{t('configSavedMsg', { oaId: savedConfig.oaId })}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 2: User Identity Link */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant={step2Done ? 'mint' : 'primary'}>2</Badge>
            <CardTitle className="text-base">{t('identitiesTitle')}</CardTitle>
          </div>
          <CardDescription>{t('identitiesDesc')}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={(e) => void handleLink(e)} className="space-y-3">
            {/* Simple Target Selector: Myself vs Teammate */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setLinkTarget('self')}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  linkTarget === 'self'
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                {t('linkTargetSelf', {
                  name: currentUser?.fullName || currentUser?.email || t('youLabel'),
                })}
              </button>

              <button
                type="button"
                onClick={() => setLinkTarget('member')}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  linkTarget === 'member'
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                {t('linkTargetMember')}
              </button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <div className="space-y-1 sm:col-span-1">
                <Input
                  value={zaloUserId}
                  onChange={(e) => setZaloUserId(e.target.value)}
                  placeholder={t('zaloUserIdPlaceholder')}
                  className="h-9 font-mono text-xs"
                  required
                />
              </div>

              {linkTarget === 'member' && (
                <div className="space-y-1 sm:col-span-1">
                  {members.length > 0 ? (
                    <select
                      value={targetUserId}
                      onChange={(e) => setTargetUserId(e.target.value)}
                      aria-label={t('userIdPlaceholder')}
                      className="h-9 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
                    >
                      <option value="">{t('selectMemberPlaceholder')}</option>
                      {members.map((member) => (
                        <option key={member.id} value={member.userId}>
                          {member.userId} ({member.role})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      value={targetUserId}
                      onChange={(e) => setTargetUserId(e.target.value)}
                      placeholder={t('userIdPlaceholder')}
                      className="h-9 font-mono text-xs"
                    />
                  )}
                </div>
              )}

              <Button
                type="submit"
                variant="soft"
                size="sm"
                className="h-9"
                disabled={linkMutation.isPending}
              >
                <UserPlus className="mr-1.5 h-3.5 w-3.5" />
                {t('linkBtn')}
              </Button>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowZaloUserHelp((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] underline cursor-pointer"
              >
                <HelpCircle className="h-3 w-3" />
                <span>{t('findZaloUserToggle')}</span>
              </button>
              {showZaloUserHelp && (
                <p className="mt-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-body)]">
                  {t('findZaloUserTip')}
                </p>
              )}
            </div>
          </form>

          {identities.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">{t('noIdentities')}</p>
          ) : (
            <div className="space-y-2">
              {identities.map((idLink) => {
                const isMe = Boolean(currentUser?.id && idLink.userId === currentUser.id);
                return (
                  <div
                    key={idLink.id}
                    className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-[var(--text-primary)]">
                        {idLink.zaloUserId}
                      </span>
                      <Badge variant="outline" className="text-[11px]">
                        {isMe ? t('youLabel') : idLink.userId}
                      </Badge>
                      <Badge variant={idLink.active ? 'mint' : 'outline'}>
                        {idLink.active ? t('statusActive') : t('statusRevoked')}
                      </Badge>
                    </div>
                    <button
                      type="button"
                      aria-label={t('unlinkBtn')}
                      disabled={unlinkMutation.isPending}
                      onClick={() => unlinkMutation.mutate(idLink.userId)}
                      className="rounded p-1 text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 3: Dispatch Approval Card (Advanced) */}
      {advancedMode && (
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
      )}
    </div>
  );
}
