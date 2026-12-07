import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  CreatedInvitationView,
  CreateInvitationRequest,
  InvitationView,
  MembershipView,
  TenantRole,
} from '../types/team.types';

export const teamService = {
  async listMembers(orgId: string, page = 0, size = 20): Promise<PageResponse<MembershipView>> {
    const res = await apiClient.get<PageResponse<MembershipView>>(
      API_ENDPOINTS.MEMBERS.LIST(orgId),
      { params: { page, size } }
    );
    return res.data;
  },

  async updateMemberRole(
    orgId: string,
    memberId: string,
    role: TenantRole
  ): Promise<MembershipView> {
    const res = await apiClient.patch<MembershipView>(
      API_ENDPOINTS.MEMBERS.UPDATE_ROLE(orgId, memberId),
      { role }
    );
    return res.data;
  },

  async removeMember(orgId: string, memberId: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.MEMBERS.REMOVE(orgId, memberId));
  },

  async listInvitations(orgId: string, page = 0, size = 20): Promise<PageResponse<InvitationView>> {
    const res = await apiClient.get<PageResponse<InvitationView>>(
      API_ENDPOINTS.MEMBERS.INVITATIONS(orgId),
      { params: { page, size } }
    );
    return res.data;
  },

  async createInvitation(
    orgId: string,
    payload: CreateInvitationRequest
  ): Promise<CreatedInvitationView> {
    const res = await apiClient.post<CreatedInvitationView>(
      API_ENDPOINTS.MEMBERS.INVITATIONS(orgId),
      payload
    );
    return res.data;
  },

  async revokeInvitation(orgId: string, invitationId: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.MEMBERS.REVOKE_INVITATION(orgId, invitationId));
  },
};
