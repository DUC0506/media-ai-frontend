'use client';

import * as React from 'react';
import { CheckCircle2, PauseCircle, Plus, Send, ShieldCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import {
  humanizeGovernanceCategory,
  humanizeGovernanceScope,
  humanizeGovernanceSeverity,
  humanizeGovernanceStatus,
  slugifyCode,
} from '@/lib/i18n/human-labels';
import { useUiStore } from '@/stores/ui.store';
import {
  useApproveBrandVersion,
  useApproveOrgVersion,
  useBrandGovernanceRules,
  useCreateBrandRule,
  useCreateOrgRule,
  useOrgGovernanceRules,
  useSubmitBrandVersion,
  useSubmitOrgVersion,
  useSuspendBrandVersion,
  useVerifyBrandEvidence,
} from '../hooks/use-governance';
import type {
  GovernanceRuleCategory,
  GovernanceRuleScope,
  GovernanceRuleSeverity,
} from '../types/governance.types';

function getVersionStatusVariant(status: string): 'mint' | 'apricot' | 'outline' {
  if (status === 'ACTIVE') return 'mint';
  if (status === 'DRAFT' || status === 'PENDING_APPROVAL') return 'apricot';
  return 'outline';
}

export function GovernanceRulesPanel({ scope }: { scope: BrandScope }) {
  const t = useTranslations('governance.rules');
  const locale = useLocale();
  const advancedMode = useUiStore((s) => s.advancedMode);

  const [scopeTab, setScopeTab] = React.useState<'BRAND' | 'ORGANIZATION'>('BRAND');
  const [showCreate, setShowCreate] = React.useState(false);

  const [ruleKey, setRuleKey] = React.useState('');
  const [name, setName] = React.useState('');
  const [category, setCategory] = React.useState<GovernanceRuleCategory>('CONTENT_GOVERNANCE');
  const [ruleScope, setRuleScope] = React.useState<GovernanceRuleScope>('BRAND');
  const [severity, setSeverity] = React.useState<GovernanceRuleSeverity>('BLOCK');
  const [mandatory, setMandatory] = React.useState(true);
  const [prohibitedTermsInput, setProhibitedTermsInput] = React.useState('');
  const [disclaimersInput, setDisclaimersInput] = React.useState('');
  const [legalReference, setLegalReference] = React.useState('');

  const brandRulesQuery = useBrandGovernanceRules(scope);
  const orgRulesQuery = useOrgGovernanceRules(scope.orgId);

  const createBrandRule = useCreateBrandRule(scope);
  const createOrgRule = useCreateOrgRule(scope.orgId);
  const submitBrand = useSubmitBrandVersion(scope);
  const approveBrand = useApproveBrandVersion(scope);
  const suspendBrand = useSuspendBrandVersion(scope);
  const verifyEvidence = useVerifyBrandEvidence(scope);
  const submitOrg = useSubmitOrgVersion(scope.orgId);
  const approveOrg = useApproveOrgVersion(scope.orgId);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const finalRuleKey = ruleKey.trim() || slugifyCode(name, 'rule');
    const prohibitedTerms = prohibitedTermsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const requiredDisclaimers = disclaimersInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      ruleKey: finalRuleKey,
      name: name.trim(),
      category,
      scope: scopeTab === 'ORGANIZATION' ? ('ORGANIZATION' as const) : ruleScope,
      mandatory,
      lockedElement: false,
      severity,
      legalReference: legalReference.trim() || undefined,
      definition: {
        ...(prohibitedTerms.length > 0 ? { prohibitedTerms } : {}),
        ...(requiredDisclaimers.length > 0 ? { requiredDisclaimers } : {}),
      },
    };

    try {
      if (scopeTab === 'ORGANIZATION') {
        await createOrgRule.mutateAsync(payload);
      } else {
        await createBrandRule.mutateAsync(payload);
      }
      setRuleKey('');
      setName('');
      setProhibitedTermsInput('');
      setDisclaimersInput('');
      setShowCreate(false);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const rules =
    scopeTab === 'ORGANIZATION' ? (orgRulesQuery.data ?? []) : (brandRulesQuery.data ?? []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setScopeTab('BRAND')}
            className={`rounded-[10px] px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              scopeTab === 'BRAND'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
            }`}
          >
            {t('brandScopeBtn')}
          </button>
          <button
            type="button"
            onClick={() => setScopeTab('ORGANIZATION')}
            className={`rounded-[10px] px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              scopeTab === 'ORGANIZATION'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
            }`}
          >
            {t('orgScopeBtn')}
          </button>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => setShowCreate((prev) => !prev)}
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" />
          {t('createBtn')}
        </Button>
      </div>

      {showCreate && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">{t('createTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleCreate(e)} className="space-y-3">
              <div className={advancedMode ? 'grid gap-2 sm:grid-cols-2' : ''}>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('namePlaceholder')}
                  className="h-9 text-xs"
                  required
                />
                {advancedMode && (
                  <Input
                    value={ruleKey}
                    onChange={(e) => setRuleKey(e.target.value)}
                    placeholder={t('ruleKeyPlaceholder')}
                    className="h-9 font-mono text-xs"
                  />
                )}
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GovernanceRuleCategory)}
                  aria-label={t('categoryLabel')}
                  className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                >
                  <option value="CONTENT_GOVERNANCE">
                    {humanizeGovernanceCategory('CONTENT_GOVERNANCE', locale)}
                  </option>
                  <option value="BRAND_IDENTITY">
                    {humanizeGovernanceCategory('BRAND_IDENTITY', locale)}
                  </option>
                  <option value="VISUAL_GOVERNANCE">
                    {humanizeGovernanceCategory('VISUAL_GOVERNANCE', locale)}
                  </option>
                  <option value="PRODUCT_GOVERNANCE">
                    {humanizeGovernanceCategory('PRODUCT_GOVERNANCE', locale)}
                  </option>
                  <option value="LEGAL_COMPLIANCE">
                    {humanizeGovernanceCategory('LEGAL_COMPLIANCE', locale)}
                  </option>
                </select>

                {scopeTab === 'BRAND' && (
                  <select
                    value={ruleScope}
                    onChange={(e) => setRuleScope(e.target.value as GovernanceRuleScope)}
                    aria-label={t('scopeLabel')}
                    className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                  >
                    <option value="BRAND">{humanizeGovernanceScope('BRAND', locale)}</option>
                    <option value="CHANNEL">{humanizeGovernanceScope('CHANNEL', locale)}</option>
                    <option value="PRODUCT">{humanizeGovernanceScope('PRODUCT', locale)}</option>
                  </select>
                )}

                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as GovernanceRuleSeverity)}
                  aria-label={t('severityLabel')}
                  className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                >
                  <option value="BLOCK">{humanizeGovernanceSeverity('BLOCK', locale)}</option>
                  <option value="WARN">{humanizeGovernanceSeverity('WARN', locale)}</option>
                  <option value="INFO">{humanizeGovernanceSeverity('INFO', locale)}</option>
                </select>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  value={prohibitedTermsInput}
                  onChange={(e) => setProhibitedTermsInput(e.target.value)}
                  placeholder={t('prohibitedPlaceholder')}
                  className="h-9 text-xs"
                />
                <Input
                  value={disclaimersInput}
                  onChange={(e) => setDisclaimersInput(e.target.value)}
                  placeholder={t('disclaimersPlaceholder')}
                  className="h-9 text-xs"
                />
              </div>

              <Input
                value={legalReference}
                onChange={(e) => setLegalReference(e.target.value)}
                placeholder={t('legalRefPlaceholder')}
                className="h-9 text-xs"
              />

              <label className="flex items-center gap-2 text-xs text-[var(--text-body)]">
                <input
                  type="checkbox"
                  checked={mandatory}
                  onChange={(e) => setMandatory(e.target.checked)}
                />
                <span>{t('mandatoryLabel')}</span>
              </label>

              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={createBrandRule.isPending || createOrgRule.isPending}
              >
                {t('saveRuleBtn')}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {rules.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-xs text-[var(--text-muted)]">
            {t('empty')}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {rules.map(({ rule, versions }) => (
            <Card key={rule.id}>
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-sm">{rule.name}</CardTitle>
                    {advancedMode && (
                      <p className="font-mono text-[11px] text-[var(--text-muted)]">
                        {rule.ruleKey}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="outline">{humanizeGovernanceScope(rule.scope, locale)}</Badge>
                    <Badge variant="outline">
                      {humanizeGovernanceCategory(rule.category, locale)}
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-2">
                {versions.map((ver) => (
                  <div
                    key={ver.id}
                    className="flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs sm:flex-row sm:items-center"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-[var(--text-muted)]">
                        v{ver.versionNo}
                      </span>
                      <Badge variant={getVersionStatusVariant(ver.status)}>
                        {humanizeGovernanceStatus(ver.status, locale)}
                      </Badge>
                      <Badge variant="outline">
                        {humanizeGovernanceSeverity(ver.severity, locale)}
                      </Badge>
                      {ver.evidenceStatus && <Badge variant="outline">{ver.evidenceStatus}</Badge>}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {ver.status === 'DRAFT' && (
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          onClick={() => {
                            if (scopeTab === 'ORGANIZATION') {
                              submitOrg.mutate({
                                versionId: ver.id,
                                expectedLockVersion: ver.lockVersion,
                              });
                            } else {
                              submitBrand.mutate({
                                versionId: ver.id,
                                expectedLockVersion: ver.lockVersion,
                              });
                            }
                          }}
                        >
                          <Send className="mr-1 h-3.5 w-3.5" />
                          {t('submitBtn')}
                        </Button>
                      )}
                      {(ver.status === 'DRAFT' || ver.status === 'PENDING_APPROVAL') && (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            if (scopeTab === 'ORGANIZATION') {
                              approveOrg.mutate({
                                versionId: ver.id,
                                payload: {
                                  confirmProvenance: true,
                                  expectedLockVersion: ver.lockVersion,
                                },
                              });
                            } else {
                              approveBrand.mutate({
                                versionId: ver.id,
                                payload: {
                                  confirmProvenance: true,
                                  expectedLockVersion: ver.lockVersion,
                                },
                              });
                            }
                          }}
                        >
                          <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                          {t('approveBtn')}
                        </Button>
                      )}
                      {scopeTab === 'BRAND' && ver.status === 'ACTIVE' && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            suspendBrand.mutate({
                              versionId: ver.id,
                              expectedLockVersion: ver.lockVersion,
                            })
                          }
                        >
                          <PauseCircle className="mr-1 h-3.5 w-3.5" />
                          {t('suspendBtn')}
                        </Button>
                      )}
                      {scopeTab === 'BRAND' && ver.evidenceSourceRef && (
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          onClick={() =>
                            verifyEvidence.mutate({
                              versionId: ver.id,
                              expectedLockVersion: ver.lockVersion,
                            })
                          }
                        >
                          <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                          {t('verifyEvidenceBtn')}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
