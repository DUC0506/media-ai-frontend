'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { integrationService } from '../services/integration.service';
import type {
  CompleteOAuthCallbackPayload,
  CreateConnectionPayload,
  DispatchZaloCardPayload,
  LinkZaloIdentityPayload,
  SelectTargetPayload,
  StoreCredentialsPayload,
  SyncMode,
  UpsertZaloOaPayload,
} from '../types/integration.types';

export function useConnectors() {
  return useQuery({
    queryKey: queryKeys.integrations.connectors(),
    queryFn: () => integrationService.listConnectors(),
  });
}

export function useConnections(orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.integrations.connections(orgId ?? 'none'),
    queryFn: () => integrationService.listConnections(orgId!),
    enabled: Boolean(orgId),
  });
}

export function useCreateConnection(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateConnectionPayload) =>
      integrationService.createConnection(orgId!, payload),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.integrations.connections(orgId) });
      }
    },
  });
}

export function useStoreCredentials(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { connectionId: string; payload: StoreCredentialsPayload }) =>
      integrationService.storeCredentials(orgId!, params.connectionId, params.payload),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.integrations.connections(orgId) });
      }
    },
  });
}

export function useCompleteOAuthCallback(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CompleteOAuthCallbackPayload) =>
      integrationService.completeOAuthCallback(orgId!, payload),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.integrations.connections(orgId) });
      }
    },
  });
}

export function useConnectionTargets(
  orgId: string | null,
  connectionId: string | null,
  enabled = true
) {
  return useQuery({
    queryKey: [...queryKeys.integrations.connections(orgId ?? 'none'), 'targets', connectionId ?? 'none'],
    queryFn: () => integrationService.listConnectionTargets(orgId!, connectionId!),
    enabled: Boolean(orgId && connectionId && enabled),
  });
}

export function useSelectConnectionTarget(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { connectionId: string; payload: SelectTargetPayload }) =>
      integrationService.selectConnectionTarget(orgId!, params.connectionId, params.payload),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.integrations.connections(orgId) });
      }
    },
  });
}

export function useTestConnection(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (connectionId: string) => integrationService.testConnection(orgId!, connectionId),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.integrations.connections(orgId) });
      }
    },
  });
}

export function useRevokeConnection(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (connectionId: string) => integrationService.revokeConnection(orgId!, connectionId),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.integrations.connections(orgId) });
      }
    },
  });
}

export function useStartOAuth(orgId: string | null) {
  return useMutation({
    mutationFn: (params: { connectionId: string; redirectUri: string }) =>
      integrationService.startOAuth(orgId!, params.connectionId, params.redirectUri),
  });
}

export function useSyncJobs(orgId: string | null, connectionId: string | null) {
  return useQuery({
    queryKey: queryKeys.integrations.syncJobs(orgId ?? 'none', connectionId ?? 'none'),
    queryFn: () => integrationService.listSyncJobs(orgId!, connectionId!),
    enabled: Boolean(orgId && connectionId),
  });
}

export function useTriggerSyncJob(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { connectionId: string; syncMode?: SyncMode }) =>
      integrationService.triggerSyncJob(orgId!, params.connectionId, params.syncMode ?? 'INCREMENTAL'),
    onSuccess: async (_data, vars) => {
      if (orgId) {
        await qc.invalidateQueries({
          queryKey: queryKeys.integrations.syncJobs(orgId, vars.connectionId),
        });
      }
    },
  });
}

export function useFileImports(orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.integrations.imports(orgId ?? 'none'),
    queryFn: () => integrationService.listFileImports(orgId!),
    enabled: Boolean(orgId),
  });
}

export function useUploadFileImport(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      file: File;
      importType: string;
      workspaceId?: string | null;
      brandId?: string | null;
    }) => integrationService.uploadFileImport(orgId!, params),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.integrations.imports(orgId) });
      }
    },
  });
}

export function useUpsertZaloOaConfig(orgId: string | null) {
  return useMutation({
    mutationFn: (payload: UpsertZaloOaPayload) =>
      integrationService.upsertZaloOaConfig(orgId!, payload),
  });
}

export function useZaloIdentities(orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.zaloOa.identities(orgId ?? 'none'),
    queryFn: () => integrationService.listZaloIdentities(orgId!),
    enabled: Boolean(orgId),
  });
}

export function useLinkZaloIdentity(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: LinkZaloIdentityPayload) =>
      integrationService.linkZaloIdentity(orgId!, payload),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.zaloOa.identities(orgId) });
      }
    },
  });
}

export function useUnlinkZaloIdentity(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => integrationService.unlinkZaloIdentity(orgId!, userId),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.zaloOa.identities(orgId) });
      }
    },
  });
}

export function useDispatchZaloApprovalCard(
  orgId: string | null,
  workspaceId: string | null,
  brandId: string | null
) {
  return useMutation({
    mutationFn: (payload: DispatchZaloCardPayload) =>
      integrationService.dispatchZaloApprovalCard(orgId!, workspaceId!, brandId!, payload),
  });
}
