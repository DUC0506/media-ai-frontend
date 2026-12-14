export type SyncMode = 'FULL' | 'INCREMENTAL';

export interface ConnectorDefinition {
  id: string;
  code: string;
  displayName: string;
  category: string;
  authType: string;
  capabilities: string[];
  fallbackMode: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectionView {
  id: string;
  organizationId: string;
  workspaceId: string | null;
  brandId: string | null;
  connectorCode: string;
  displayName: string;
  status: string;
  scopes: string[];
  config: Record<string, unknown> | null;
  externalAccountId: string | null;
  hasCredentials: boolean;
  lastTestedAt: string | null;
  lastError: string | null;
  revokedAt: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectionTestResult {
  connectionId: string;
  healthy: boolean;
  status: string;
  message: string;
  testedAt: string;
}

export interface StartOAuthView {
  stateId: string;
  connectionId: string;
  state: string;
  codeChallenge: string;
  codeChallengeMethod: string;
  redirectUri: string;
  expiresAt: string;
  authorizationUrl?: string | null;
}

export interface SocialPublishTarget {
  targetId: string;
  name: string;
  category: string | null;
  avatarUrl: string | null;
  metadata: Record<string, unknown> | null;
}

export interface SelectTargetPayload {
  targetId: string;
  displayName?: string;
}

export interface SyncJob {
  id: string;
  organizationId: string;
  connectionId: string;
  syncMode: SyncMode | string;
  cursorToken: string | null;
  status: string;
  recordsProcessed: number;
  recordsFailed: number;
  errorMessage: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FileImportRecord {
  id: string;
  organizationId: string;
  workspaceId: string | null;
  brandId: string | null;
  connectionId: string | null;
  importType: string;
  originalFilename: string;
  storageBucket: string;
  storageKey: string;
  contentType: string;
  sizeBytes: number;
  sha256Checksum: string | null;
  status: string;
  summary: Record<string, unknown> | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ZaloOaConfigView {
  id: string;
  organizationId: string;
  oaId: string;
  appId: string;
  tokenExpiresAt: string | null;
  active: boolean;
  updatedAt: string;
}

export interface ZaloUserIdentityLink {
  id: string;
  organizationId: string;
  userId: string;
  oaId: string;
  zaloUserId: string;
  active: boolean;
  linkedAt: string;
  revokedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DispatchApprovalCardResult {
  notificationId: string;
  asyncJobId: string;
  approveCallbackToken: string;
  rejectCallbackToken: string;
}

export interface CreateConnectionPayload {
  workspaceId?: string | null;
  brandId?: string | null;
  connectorCode: string;
  displayName: string;
  externalAccountId?: string | null;
}

export interface StoreCredentialsPayload {
  secrets: Record<string, unknown>;
  expiresAt?: string | null;
}

export interface CompleteOAuthCallbackPayload {
  state: string;
  authorizationCode: string;
  externalAccountId?: string;
}

export interface UpsertZaloOaPayload {
  oaId: string;
  appId: string;
  appSecret?: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface LinkZaloIdentityPayload {
  userId?: string;
  zaloUserId: string;
}

export interface DispatchZaloCardPayload {
  approvalStepId: string;
  targetUserId: string;
  title?: string;
  subtitle?: string;
}

export interface TelegramBotConfigView {
  id: string;
  organizationId: string;
  botUsername: string;
  active: boolean;
  updatedAt: string;
  webhookAutoConfigured?: boolean;
  connectionMode?: string;
  autoDispatchEnabled?: boolean;
}

export interface TelegramUserIdentityLink {
  id: string;
  organizationId: string;
  userId: string;
  telegramUserId: string;
  telegramChatId: string;
  active: boolean;
  linkedAt: string;
  revokedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertTelegramBotPayload {
  botUsername?: string;
  botToken?: string;
  webhookSecret?: string;
}

export interface LinkTelegramIdentityPayload {
  userId?: string;
  telegramUserId: string;
  telegramChatId?: string;
}

export interface DispatchTelegramCardPayload {
  approvalStepId: string;
  targetUserId: string;
  title?: string;
  subtitle?: string;
}
