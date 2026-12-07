'use client';

import * as React from 'react';
import { Cpu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAdminAiProviders, useUpdateAdminAiProvider } from '../hooks/use-admin';

export function AdminAiProvidersWorkspace() {
  const t = useTranslations('admin.aiProviders');
  const providersQuery = useAdminAiProviders();
  const updateMutation = useUpdateAdminAiProvider();

  const [drafts, setDrafts] = React.useState<
    Record<string, { priority: string; creditsPerUnit: string }>
  >({});

  const providers = providersQuery.data ?? [];

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Cpu className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      {providers.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-sm text-[var(--text-muted)]">{t('empty')}</CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {providers.map((profile) => {
            const draft = drafts[profile.id] ?? {
              priority: String(profile.priority),
              creditsPerUnit: String(profile.creditsPerUnit),
            };
            return (
              <Card key={profile.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{profile.displayName}</CardTitle>
                      <CardDescription>
                        {profile.providerCode}/{profile.modelCode}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{profile.capability}</Badge>
                      <Badge variant={profile.enabled ? 'mint' : 'danger'}>
                        {profile.enabled ? t('enabledBadge') : t('disabledBadge')}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    in1k={profile.inputCostPer1kMicroUsd}µ$ · out1k=
                    {profile.outputCostPer1kMicroUsd}µ$ · perUnit={profile.perUnitCostMicroUsd}µ$
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label
                        htmlFor={`priority-${profile.id}`}
                        className="text-[11px] text-[var(--text-muted)]"
                      >
                        {t('priorityLabel')}
                      </label>
                      <Input
                        id={`priority-${profile.id}`}
                        type="number"
                        value={draft.priority}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [profile.id]: { ...draft, priority: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor={`credits-${profile.id}`}
                        className="text-[11px] text-[var(--text-muted)]"
                      >
                        {t('creditsPerUnitLabel')}
                      </label>
                      <Input
                        id={`credits-${profile.id}`}
                        type="number"
                        value={draft.creditsPerUnit}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [profile.id]: { ...draft, creditsPerUnit: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={updateMutation.isPending}
                      onClick={() =>
                        void updateMutation.mutateAsync({
                          profileId: profile.id,
                          payload: {
                            priority: Number(draft.priority) || profile.priority,
                            creditsPerUnit: Number(draft.creditsPerUnit) || profile.creditsPerUnit,
                          },
                        })
                      }
                    >
                      {t('saveBtn')}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={updateMutation.isPending}
                      onClick={() =>
                        void updateMutation.mutateAsync({
                          profileId: profile.id,
                          payload: { enabled: !profile.enabled },
                        })
                      }
                    >
                      {profile.enabled ? t('disableBtn') : t('enableBtn')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
