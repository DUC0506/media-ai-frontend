export type TenantRole =
  | 'OWNER'
  | 'ADMIN'
  | 'MARKETING_MANAGER'
  | 'CONTENT_CREATOR'
  | 'DESIGNER'
  | 'VIEWER';

export const TENANT_ROLES: readonly TenantRole[] = [
  'OWNER',
  'ADMIN',
  'MARKETING_MANAGER',
  'CONTENT_CREATOR',
  'DESIGNER',
  'VIEWER',
] as const;

export interface MembershipView {
  id: string;
  organizationId: string;
  workspaceId: string | null;
  userId: string;
  role: TenantRole | string;
  status: string;
  createdAt: string;
  updatedAt: string;
  fullName?: string | null;
  email?: string | null;
}

export interface InvitationView {
  id: string;
  organizationId: string;
  workspaceId: string | null;
  email: string;
  role: TenantRole | string;
  status: string;
  invitedBy: string;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}

export interface CreatedInvitationView {
  id: string;
  organizationId: string;
  workspaceId: string | null;
  email: string;
  role: TenantRole | string;
  status: string;
  expiresAt: string;
  invitationToken: string;
}

export interface CreateInvitationRequest {
  email: string;
  role: TenantRole;
  workspaceId?: string;
}
