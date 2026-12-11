import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { teamService } from '../services/team.service';
import type { CreateInvitationRequest, TenantRole } from '../types/team.types';

export function useOrgMembers(orgId: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.team.members(orgId ?? 'none'),
    queryFn: () => teamService.listMembers(orgId!),
    enabled: Boolean(orgId) && enabled,
  });
}

export function useOrgInvitations(orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.team.invitations(orgId ?? 'none'),
    queryFn: () => teamService.listInvitations(orgId!),
    enabled: Boolean(orgId),
  });
}

export function useUpdateMemberRole(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: TenantRole }) =>
      teamService.updateMemberRole(orgId!, memberId, role),
    onSuccess: () => {
      if (!orgId) return;
      void qc.invalidateQueries({ queryKey: queryKeys.team.members(orgId) });
    },
  });
}

export function useRemoveMember(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => teamService.removeMember(orgId!, memberId),
    onSuccess: () => {
      if (!orgId) return;
      void qc.invalidateQueries({ queryKey: queryKeys.team.members(orgId) });
    },
  });
}

export function useCreateInvitation(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateInvitationRequest) => teamService.createInvitation(orgId!, payload),
    onSuccess: () => {
      if (!orgId) return;
      void qc.invalidateQueries({ queryKey: queryKeys.team.invitations(orgId) });
    },
  });
}

export function useRevokeInvitation(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) => teamService.revokeInvitation(orgId!, invitationId),
    onSuccess: () => {
      if (!orgId) return;
      void qc.invalidateQueries({ queryKey: queryKeys.team.invitations(orgId) });
    },
  });
}
