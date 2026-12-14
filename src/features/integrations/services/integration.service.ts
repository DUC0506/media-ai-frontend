import { ApiError } from '@/lib/api/api-error';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  CompleteOAuthCallbackPayload,
  ConnectionTestResult,
  ConnectionView,
  ConnectorDefinition,
  CreateConnectionPayload,
  DispatchApprovalCardResult,
  DispatchTelegramCardPayload,
  DispatchZaloCardPayload,
  FileImportRecord,
  LinkTelegramIdentityPayload,
  LinkZaloIdentityPayload,
  SelectTargetPayload,
  SocialPublishTarget,
  StartOAuthView,
  StoreCredentialsPayload,
  SyncJob,
  SyncMode,
  TelegramBotConfigView,
  TelegramUserIdentityLink,
  UpsertTelegramBotPayload,
  UpsertZaloOaPayload,
  ZaloOaConfigView,
  ZaloUserIdentityLink,
} from '../types/integration.types';

export const integrationService = {
  async listConnectors(): Promise<ConnectorDefinition[]> {
    const res = await apiClient.get<ConnectorDefinition[]>(API_ENDPOINTS.INTEGRATIONS.CONNECTORS);
    return res.data;
  },

  async listConnections(
    orgId: string,
    page = 0,
    size = 20
  ): Promise<PageResponse<ConnectionView>> {
    const res = await apiClient.get<PageResponse<ConnectionView>>(
      API_ENDPOINTS.INTEGRATIONS.CONNECTIONS(orgId),
      { params: { page, size } }
    );
    return res.data;
  },

  async createConnection(
    orgId: string,
    payload: CreateConnectionPayload
  ): Promise<ConnectionView> {
    const res = await apiClient.post<ConnectionView>(
      API_ENDPOINTS.INTEGRATIONS.CONNECTIONS(orgId),
      payload
    );
    return res.data;
  },

  async storeCredentials(
    orgId: string,
    connectionId: string,
    payload: StoreCredentialsPayload
  ): Promise<ConnectionView> {
    const res = await apiClient.put<ConnectionView>(
      API_ENDPOINTS.INTEGRATIONS.CREDENTIALS(orgId, connectionId),
      payload
    );
    return res.data;
  },

  async completeOAuthCallback(
    orgId: string,
    payload: CompleteOAuthCallbackPayload
  ): Promise<ConnectionView> {
    const res = await apiClient.post<ConnectionView>(
      API_ENDPOINTS.INTEGRATIONS.OAUTH_CALLBACK(orgId),
      payload
    );
    return res.data;
  },

  async listConnectionTargets(
    orgId: string,
    connectionId: string
  ): Promise<SocialPublishTarget[]> {
    const res = await apiClient.get<SocialPublishTarget[]>(
      API_ENDPOINTS.INTEGRATIONS.TARGETS(orgId, connectionId)
    );
    return res.data;
  },

  async selectConnectionTarget(
    orgId: string,
    connectionId: string,
    payload: SelectTargetPayload
  ): Promise<ConnectionView> {
    const res = await apiClient.put<ConnectionView>(
      API_ENDPOINTS.INTEGRATIONS.SELECT_TARGET(orgId, connectionId),
      payload
    );
    return res.data;
  },

  async testConnection(orgId: string, connectionId: string): Promise<ConnectionTestResult> {
    const res = await apiClient.post<ConnectionTestResult>(
      API_ENDPOINTS.INTEGRATIONS.TEST(orgId, connectionId)
    );
    return res.data;
  },

  async revokeConnection(orgId: string, connectionId: string): Promise<ConnectionView> {
    const res = await apiClient.post<ConnectionView>(
      API_ENDPOINTS.INTEGRATIONS.REVOKE(orgId, connectionId)
    );
    return res.data;
  },

  async startOAuth(
    orgId: string,
    connectionId: string,
    redirectUri: string
  ): Promise<StartOAuthView> {
    const res = await apiClient.post<StartOAuthView>(
      API_ENDPOINTS.INTEGRATIONS.OAUTH_START(orgId, connectionId),
      { redirectUri }
    );
    return res.data;
  },

  async triggerSyncJob(
    orgId: string,
    connectionId: string,
    syncMode: SyncMode = 'INCREMENTAL'
  ): Promise<SyncJob> {
    const res = await apiClient.post<SyncJob>(
      API_ENDPOINTS.INTEGRATIONS.SYNC_JOBS(orgId, connectionId),
      { syncMode }
    );
    return res.data;
  },

  async listSyncJobs(
    orgId: string,
    connectionId: string,
    page = 0,
    size = 20
  ): Promise<PageResponse<SyncJob>> {
    const res = await apiClient.get<PageResponse<SyncJob>>(
      API_ENDPOINTS.INTEGRATIONS.SYNC_JOBS(orgId, connectionId),
      { params: { page, size } }
    );
    return res.data;
  },

  async listFileImports(
    orgId: string,
    page = 0,
    size = 20
  ): Promise<PageResponse<FileImportRecord>> {
    const res = await apiClient.get<PageResponse<FileImportRecord>>(
      API_ENDPOINTS.INTEGRATIONS.IMPORTS(orgId),
      { params: { page, size } }
    );
    return res.data;
  },

  async uploadFileImport(
    orgId: string,
    params: {
      file: File;
      importType: string;
      workspaceId?: string | null;
      brandId?: string | null;
    }
  ): Promise<FileImportRecord> {
    const formData = new FormData();
    formData.append('file', params.file);
    const res = await apiClient.post<FileImportRecord>(
      API_ENDPOINTS.INTEGRATIONS.IMPORTS(orgId),
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        params: {
          importType: params.importType,
          ...(params.workspaceId ? { workspaceId: params.workspaceId } : {}),
          ...(params.brandId ? { brandId: params.brandId } : {}),
        },
      }
    );
    return res.data;
  },

  async upsertZaloOaConfig(
    orgId: string,
    payload: UpsertZaloOaPayload
  ): Promise<ZaloOaConfigView> {
    const res = await apiClient.put<ZaloOaConfigView>(
      API_ENDPOINTS.ZALO_OA.CONFIG(orgId),
      payload
    );
    return res.data;
  },

  async listZaloIdentities(orgId: string): Promise<ZaloUserIdentityLink[]> {
    const res = await apiClient.get<ZaloUserIdentityLink[]>(
      API_ENDPOINTS.ZALO_OA.IDENTITIES(orgId)
    );
    return res.data;
  },

  async linkZaloIdentity(
    orgId: string,
    payload: LinkZaloIdentityPayload
  ): Promise<ZaloUserIdentityLink> {
    const res = await apiClient.post<ZaloUserIdentityLink>(
      API_ENDPOINTS.ZALO_OA.LINK_IDENTITY(orgId),
      payload
    );
    return res.data;
  },

  async unlinkZaloIdentity(orgId: string, userId: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.ZALO_OA.UNLINK_IDENTITY(orgId, userId));
  },

  async dispatchZaloApprovalCard(
    orgId: string,
    workspaceId: string,
    brandId: string,
    payload: DispatchZaloCardPayload
  ): Promise<DispatchApprovalCardResult> {
    const res = await apiClient.post<DispatchApprovalCardResult>(
      API_ENDPOINTS.ZALO_OA.DISPATCH_CARD(orgId, workspaceId, brandId),
      payload
    );
    return res.data;
  },

  async getTelegramBotConfig(orgId: string): Promise<TelegramBotConfigView | null> {
    try {
      const res = await apiClient.get<TelegramBotConfigView>(
        API_ENDPOINTS.TELEGRAM.CONFIG(orgId)
      );
      return res.data;
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        return null;
      }
      throw err;
    }
  },

  async upsertTelegramBotConfig(
    orgId: string,
    payload: UpsertTelegramBotPayload
  ): Promise<TelegramBotConfigView> {
    const res = await apiClient.put<TelegramBotConfigView>(
      API_ENDPOINTS.TELEGRAM.CONFIG(orgId),
      payload
    );
    return res.data;
  },

  async updateTelegramAutoDispatch(
    orgId: string,
    enabled: boolean
  ): Promise<TelegramBotConfigView> {
    const res = await apiClient.patch<TelegramBotConfigView>(
      API_ENDPOINTS.TELEGRAM.AUTO_DISPATCH(orgId),
      { enabled }
    );
    return res.data;
  },

  async listTelegramIdentities(orgId: string): Promise<TelegramUserIdentityLink[]> {
    const res = await apiClient.get<TelegramUserIdentityLink[]>(
      API_ENDPOINTS.TELEGRAM.IDENTITIES(orgId)
    );
    return res.data;
  },

  async linkTelegramIdentity(
    orgId: string,
    payload: LinkTelegramIdentityPayload
  ): Promise<TelegramUserIdentityLink> {
    const res = await apiClient.post<TelegramUserIdentityLink>(
      API_ENDPOINTS.TELEGRAM.LINK_IDENTITY(orgId),
      payload
    );
    return res.data;
  },

  async unlinkTelegramIdentity(orgId: string, userId: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.TELEGRAM.UNLINK_IDENTITY(orgId, userId));
  },

  async dispatchTelegramApprovalCard(
    orgId: string,
    workspaceId: string,
    brandId: string,
    payload: DispatchTelegramCardPayload
  ): Promise<DispatchApprovalCardResult> {
    const res = await apiClient.post<DispatchApprovalCardResult>(
      API_ENDPOINTS.TELEGRAM.DISPATCH_CARD(orgId, workspaceId, brandId),
      payload
    );
    return res.data;
  },
};
