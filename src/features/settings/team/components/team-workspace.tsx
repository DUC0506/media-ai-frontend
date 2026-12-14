'use client';

import * as React from 'react';
import { MailPlus, Trash2, UserCheck, Users } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { OrgSettingsNav } from '@/features/settings/components/org-settings-nav';
import { humanizeMembershipStatus, humanizeTenantRole } from '@/lib/i18n/human-labels';
import {
  useCreateInvitation,
  useOrgInvitations,
  useOrgMembers,
  useRemoveMember,
  useRevokeInvitation,
  useUpdateMemberRole,
} from '../hooks/use-team';
import { TENANT_ROLES, type CreatedInvitationView, type TenantRole } from '../types/team.types';

export function TeamWorkspace() {
  const t = useTranslations('team');
  const locale = useLocale();
  const { activeOrgId } = useTenantContext();

  const [email, setEmail] = React.useState('');
  const [role, setRole] = React.useState<TenantRole>('CONTENT_CREATOR');
  const [createdInvite, setCreatedInvite] = React.useState<CreatedInvitationView | null>(null);

  const membersQuery = useOrgMembers(activeOrgId);
  const invitationsQuery = useOrgInvitations(activeOrgId);

  const inviteMutation = useCreateInvitation(activeOrgId);
  const updateRoleMutation = useUpdateMemberRole(activeOrgId);
  const removeMutation = useRemoveMember(activeOrgId);
  const revokeMutation = useRevokeInvitation(activeOrgId);

  if (!activeOrgId) {
    return (
      <div className="space-y-5">
        <OrgSettingsNav />
        <Card>
          <CardContent className="py-8 text-sm text-[var(--text-muted)]">
            {t('noOrgSelected')}
          </CardContent>
        </Card>
      </div>
    );
  }

  const members = membersQuery.data?.content ?? [];
  const invitations = invitationsQuery.data?.content ?? [];

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const res = await inviteMutation.mutateAsync({
        email: email.trim(),
        role,
      });
      setCreatedInvite(res);
      setEmail('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  return (
    <div className="space-y-5">
      <OrgSettingsNav />

      <div>
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      {createdInvite && (
        <div className="rounded-[12px] border border-[var(--surface-mint-deep)]/40 bg-[var(--surface-mint)]/50 p-3.5 text-xs text-[var(--text-primary)]">
          <p className="font-semibold">
            {t('inviteCreatedBanner', {
              email: createdInvite.email,
              role: humanizeTenantRole(createdInvite.role, locale),
            })}
          </p>
          <p className="mt-1 font-mono text-[11px]">
            {t('inviteTokenLabel')}: {createdInvite.invitationToken}
          </p>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MailPlus className="h-4 w-4 text-[var(--brand-accent)]" />
              {t('invite.title')}
            </CardTitle>
            <CardDescription>{t('invite.description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleInvite} className="space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor="team-invite-email"
                  className="text-xs font-medium text-[var(--text-body)]"
                >
                  {t('invite.emailLabel')}
                </label>
                <Input
                  id="team-invite-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('invite.emailPlaceholder')}
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="team-invite-role"
                  className="text-xs font-medium text-[var(--text-body)]"
                >
                  {t('invite.roleLabel')}
                </label>
                <select
                  id="team-invite-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as TenantRole)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {TENANT_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {humanizeTenantRole(r, locale)}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={inviteMutation.isPending || !email.trim()}
              >
                {t('invite.submitBtn')}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserCheck className="h-4 w-4 text-[var(--brand-accent)]" />
                {t('membersTitle')} ({members.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {members.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">{t('membersEmpty')}</p>
              ) : (
                members.map((member) => {
                  const primaryName = member.fullName?.trim() || member.email?.trim() || member.userId;
                  const showEmailSubline =
                    Boolean(member.fullName?.trim()) && Boolean(member.email?.trim());
                  return (
                    <div
                      key={member.id}
                      className="flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] p-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {primaryName}
                          </span>
                          <Badge variant="mint">
                            {humanizeMembershipStatus(member.status, locale)}
                          </Badge>
                        </div>
                        {showEmailSubline && (
                          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                            {member.email}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          aria-label={t('memberRoleAria', { userId: member.userId })}
                          value={member.role}
                          disabled={updateRoleMutation.isPending}
                          onChange={(e) =>
                            updateRoleMutation.mutate({
                              memberId: member.id,
                              role: e.target.value as TenantRole,
                            })
                          }
                          className="h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-primary)]"
                        >
                          {TENANT_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {humanizeTenantRole(r, locale)}
                            </option>
                          ))}
                        </select>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={removeMutation.isPending}
                          onClick={() => removeMutation.mutate(member.id)}
                        >
                          <Trash2 className="mr-1 h-3.5 w-3.5" />
                          {t('removeBtn')}
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t('invitationsTitle')} ({invitations.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {invitations.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">{t('invitationsEmpty')}</p>
              ) : (
                invitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] p-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {inv.email}
                        </span>
                        <Badge variant="apricot">{humanizeTenantRole(inv.role, locale)}</Badge>
                        <Badge variant="outline">{humanizeMembershipStatus(inv.status, locale)}</Badge>
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={revokeMutation.isPending}
                      onClick={() => revokeMutation.mutate(inv.id)}
                    >
                      {t('revokeBtn')}
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
