export type McpConnectionStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED';

export type McpPendingActionStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'EXECUTED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'FAILED';

export interface McpConnectionView {
  id: string;
  organizationId: string;
  clientId: string;
  clientName: string;
  allowedWorkspaceIds: string[];
  allowedBrandIds: string[];
  grantedScopes: string[];
  status: McpConnectionStatus;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface McpPendingActionView {
  id: string;
  connectionId: string;
  organizationId: string;
  workspaceId: string | null;
  brandId: string | null;
  actionType: string;
  toolName: string;
  actionSummary: string;
  payloadSha256: string;
  estimatedCredits: number;
  status: McpPendingActionStatus;
  expiresAt: string;
  confirmedAt: string | null;
  executedAt: string | null;
  createdAt: string;
}
