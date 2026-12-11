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
  KeyRound,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { StepBars } from '@/components/ui/step-bars';
import { envConfig } from '@/config/env.config';
import { notify } from '@/stores/notification.store';
import { getAuthModeKey, getChannelMeta } from '../data/channel-catalog';
import {
  useCompleteOAuthCallback,
  useCreateConnection,
  useStartOAuth,
  useStoreCredentials,
  useTestConnection,
} from '../hooks/use-integrations';
import type {
  ConnectionTestResult,
  ConnectionView,
  ConnectorDefinition,
  StartOAuthView,
} from '../types/integration.types';

export interface ChannelSetupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orgId: string;
  workspaceId: string | null;
  brandId: string | null;
  brandName?: string | null;
  connector: ConnectorDefinition | null;
  initialConnection?: ConnectionView | null;
}

export function ChannelSetupDialog(props: ChannelSetupDialogProps) {
  const { open, onOpenChange, connector, initialConnection } = props;

  if (!open || (!connector && !initialConnection)) {
    return null;
  }

  const instanceKey = `${connector?.code ?? 'none'}:${initialConnection?.id ?? 'new'}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ChannelSetupDialogBody key={instanceKey} {...props} />
    </Dialog>
  );
}

function ChannelSetupDialogBody({
  onOpenChange,
  orgId,
  workspaceId,
  brandId,
  brandName,
  connector,
  initialConnection = null,
}: ChannelSetupDialogProps) {
  const t = useTranslations('integrations.wizard');
  const tCommon = useTranslations('common');

  const createMutation = useCreateConnection(orgId);
  const storeCredentialsMutation = useStoreCredentials(orgId);
  const startOAuthMutation = useStartOAuth(orgId);
  const completeOAuthMutation = useCompleteOAuthCallback(orgId);
  const testMutation = useTestConnection(orgId);

  const suggestedName = React.useMemo(() => {
    if (initialConnection) return initialConnection.displayName;
    if (!connector) return '';
    return brandName ? `${brandName} - ${connector.displayName}` : connector.displayName;
  }, [brandName, connector, initialConnection]);

  const [step, setStep] = React.useState<1 | 2 | 3>(initialConnection ? 2 : 1);
  const [connection, setConnection] = React.useState<ConnectionView | null>(initialConnection);
  const [displayName, setDisplayName] = React.useState(suggestedName);
  const [externalAccountId, setExternalAccountId] = React.useState(
    initialConnection?.externalAccountId ?? ''
  );
  const [showOptionalId, setShowOptionalId] = React.useState(false);

  const [secretValue, setSecretValue] = React.useState('');
  const [showSecret, setShowSecret] = React.useState(false);
  const [oauthState, setOauthState] = React.useState<StartOAuthView | null>(null);
  const [showAuthCodeForm, setShowAuthCodeForm] = React.useState(false);
  const [authCode, setAuthCode] = React.useState('');
  const [testResult, setTestResult] = React.useState<ConnectionTestResult | null>(null);
  const [copiedWebhook, setCopiedWebhook] = React.useState(false);

  if (!connector && !connection) return null;

  const effectiveConnectorCode = connector?.code ?? connection?.connectorCode ?? '';
  const effectiveConnectorName = connector?.displayName ?? connection?.displayName ?? '';
  const effectiveAuthType = connector?.authType ?? 'API_KEY';
  const authMode = getAuthModeKey(effectiveAuthType);
  const meta = getChannelMeta({
    code: effectiveConnectorCode,
    category: connector?.category ?? 'DATA',
    authType: effectiveAuthType,
  });

  const inboundWebhookUrl = connection
    ? `${envConfig.apiBaseUrl}/webhooks/inbound/${connection.id}`
    : '';

  const handleCopyWebhook = async () => {
    if (!inboundWebhookUrl || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(inboundWebhookUrl);
      setCopiedWebhook(true);
      notify.success(t('webhookCopied'));
      setTimeout(() => setCopiedWebhook(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleStep1Create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !effectiveConnectorCode) return;
    try {
      const created = await createMutation.mutateAsync({
        workspaceId,
        brandId,
        connectorCode: effectiveConnectorCode,
        displayName: displayName.trim(),
        externalAccountId: externalAccountId.trim() || undefined,
      });
      setConnection(created);
      setStep(authMode === 'none' ? 3 : 2);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleStartOAuth = async () => {
    if (!connection) return;
    try {
      const redirectUri =
        typeof window !== 'undefined'
          ? `${window.location.origin}/channels/oauth/callback`
          : `${envConfig.appUrl}/channels/oauth/callback`;
      const res = await startOAuthMutation.mutateAsync({
        connectionId: connection.id,
        redirectUri,
      });
      if (res.authorizationUrl && typeof window !== 'undefined') {
        try {
          window.location.assign(res.authorizationUrl);
          return;
        } catch {
          // Fallback to displaying state details if browser navigation fails
        }
      }
      setOauthState(res);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleCompleteOAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oauthState || !authCode.trim()) return;
    try {
      const updated = await completeOAuthMutation.mutateAsync({
        state: oauthState.state,
        authorizationCode: authCode.trim(),
        externalAccountId: externalAccountId.trim() || undefined,
      });
      setConnection(updated);
      setStep(3);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connection || !secretValue.trim()) return;
    try {
      const updated = await storeCredentialsMutation.mutateAsync({
        connectionId: connection.id,
        payload: {
          secrets: {
            [meta.secretFieldKey]: secretValue.trim(),
          },
        },
      });
      setConnection(updated);
      setStep(3);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleRunTest = async () => {
    if (!connection) return;
    try {
      const res = await testMutation.mutateAsync(connection.id);
      setTestResult(res);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  return (
    <>
      <DialogHeader>
        <div className="flex items-center gap-2 pr-8">
          <Badge variant="primary">{t('stepCounter', { current: step, total: 3 })}</Badge>
          <span className="text-xs font-medium text-[var(--text-muted)]">
            {effectiveConnectorName}
          </span>
        </div>
        <DialogTitle className="pt-1">
          {step === 1
            ? t('step1Title')
            : step === 2
              ? t('step2Title')
              : t('step3Title')}
        </DialogTitle>
        <DialogDescription>
          {step === 1
            ? t('step1Desc')
            : step === 2
              ? t('step2Desc')
              : t('step3Desc')}
        </DialogDescription>
      </DialogHeader>

      <div className="my-4">
        <StepBars
          total={3}
          completed={step}
          ariaLabel={t('stepCounter', { current: step, total: 3 })}
        />
      </div>

      {/* Step 1: Name Channel */}
      {step === 1 && (
        <form onSubmit={(e) => void handleStep1Create(e)} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="wizard-channel-name"
              className="block text-xs font-semibold text-[var(--text-primary)]"
            >
              {t('nameLabel')}
            </label>
            <Input
              id="wizard-channel-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={t('namePlaceholder')}
              required
            />
            <p className="text-[11px] text-[var(--text-muted)]">{t('nameHelper')}</p>
          </div>

          <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <button
              type="button"
              onClick={() => setShowOptionalId((prev) => !prev)}
              className="flex w-full items-center justify-between text-xs font-semibold text-[var(--text-body)] cursor-pointer"
            >
              <span>{t('optionalIdToggle')}</span>
              {showOptionalId ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {showOptionalId && (
              <div className="mt-2.5 space-y-1">
                <Input
                  id="wizard-external-id"
                  value={externalAccountId}
                  onChange={(e) => setExternalAccountId(e.target.value)}
                  placeholder={t('externalIdPlaceholder')}
                  className="font-mono text-xs"
                />
                <p className="text-[11px] text-[var(--text-muted)]">
                  {t(`externalIdHints.${meta.externalIdHintKey ?? 'default'}`)}
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              {tCommon('cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!displayName.trim() || createMutation.isPending}
            >
              {createMutation.isPending ? tCommon('loading') : t('continueBtn')}
            </Button>
          </DialogFooter>
        </form>
      )}

      {/* Step 2: Authenticate */}
      {step === 2 && connection && (
        <div className="space-y-4">
          <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-sage)]/50 p-3 text-xs">
            <p className="font-semibold text-[var(--text-primary)]">{t('quickGuideTitle')}</p>
            <p className="mt-1 leading-relaxed text-[var(--text-body)]">
              {t(`authGuide.${authMode}`)}
            </p>
          </div>

          {authMode === 'oauth' ? (
            <div className="space-y-3">
              <Button
                type="button"
                variant="primary"
                size="sm"
                className="w-full"
                disabled={startOAuthMutation.isPending}
                onClick={() => void handleStartOAuth()}
              >
                <KeyRound className="mr-1.5 h-3.5 w-3.5" />
                {t('startOAuthBtn')}
              </Button>

              {oauthState && (
                <div className="space-y-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                  <p className="font-semibold text-[var(--text-primary)]">{t('oauthStartedTitle')}</p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    state: {oauthState.state}
                  </p>

                  <button
                    type="button"
                    onClick={() => setShowAuthCodeForm((prev) => !prev)}
                    className="text-xs font-semibold text-[var(--brand-accent-ink)] underline cursor-pointer"
                  >
                    {t('enterAuthCodeToggle')}
                  </button>

                  {showAuthCodeForm && (
                    <form onSubmit={(e) => void handleCompleteOAuth(e)} className="space-y-2 pt-1">
                      <Input
                        value={authCode}
                        onChange={(e) => setAuthCode(e.target.value)}
                        placeholder={t('authCodePlaceholder')}
                        className="font-mono text-xs"
                        required
                      />
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        disabled={!authCode.trim() || completeOAuthMutation.isPending}
                      >
                        {t('completeOAuthBtn')}
                      </Button>
                    </form>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] underline cursor-pointer"
                >
                  {t('skipToVerifyBtn')}
                </button>
                <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                  {tCommon('close')}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSaveCredentials(e)} className="space-y-3">
              {authMode === 'webhook' && inboundWebhookUrl && (
                <div className="space-y-1.5 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {t('webhookUrlLabel')}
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
                  <p className="break-all font-mono text-[11px] text-[var(--text-muted)]">
                    {inboundWebhookUrl}
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="wizard-secret-input"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {authMode === 'webhook' ? t('webhookSecretLabel') : t('apiKeyLabel')}
                </label>
                <div className="relative">
                  <Input
                    id="wizard-secret-input"
                    type={showSecret ? 'text' : 'password'}
                    value={secretValue}
                    onChange={(e) => setSecretValue(e.target.value)}
                    placeholder={
                      authMode === 'webhook'
                        ? t('webhookSecretPlaceholder')
                        : t('apiKeyPlaceholder')
                    }
                    className="pr-10 font-mono text-xs"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showSecret ? t('hideSecret') : t('showSecret')}
                    onClick={() => setShowSecret((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{t('encryptionNote')}</span>
              </div>

              <DialogFooter>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="mr-auto text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] underline cursor-pointer"
                >
                  {t('skipToVerifyBtn')}
                </button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!secretValue.trim() || storeCredentialsMutation.isPending}
                >
                  {t('saveSecretBtn')}
                </Button>
              </DialogFooter>
            </form>
          )}
        </div>
      )}

      {/* Step 3: Verify & Finish */}
      {step === 3 && connection && (
        <div className="space-y-4">
          <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {connection.displayName}
                </p>
                <p className="text-xs text-[var(--text-muted)]">{effectiveConnectorName}</p>
              </div>
              <Badge variant="mint">{t('savedBadge')}</Badge>
            </div>

            <div className="mt-4">
              <Button
                type="button"
                variant="soft"
                size="sm"
                className="w-full"
                disabled={testMutation.isPending}
                onClick={() => void handleRunTest()}
              >
                <Play className="mr-1.5 h-3.5 w-3.5" />
                {t('verifyNowBtn')}
              </Button>
            </div>
          </div>

          {testResult && (
            <div
              className={`flex items-start gap-2.5 rounded-[12px] border p-3 text-xs ${
                testResult.healthy
                  ? 'border-[var(--surface-mint-deep)]/40 bg-[var(--surface-mint)]/45 text-[var(--text-primary)]'
                  : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">
                  {testResult.healthy ? t('verifyHealthy') : t('verifyUnhealthy')}
                </p>
                <p className="mt-0.5">{testResult.message}</p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="primary" size="sm" onClick={() => onOpenChange(false)}>
              {t('finishBtn')}
            </Button>
          </DialogFooter>
        </div>
      )}
    </>
  );
}
