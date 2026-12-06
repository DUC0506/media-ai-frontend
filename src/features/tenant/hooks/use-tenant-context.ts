'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { tenantService } from '../services/tenant.service';
import type { CreateBrandPayload } from '../types/tenant.types';

export function useTenantContext() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const activeOrgId = useTenantStore((s) => s.activeOrgId);
  const activeWorkspaceId = useTenantStore((s) => s.activeWorkspaceId);
  const activeBrandId = useTenantStore((s) => s.activeBrandId);
  const setActiveOrg = useTenantStore((s) => s.setActiveOrg);
  const setActiveWorkspace = useTenantStore((s) => s.setActiveWorkspace);
  const setActiveBrand = useTenantStore((s) => s.setActiveBrand);

  const orgsQuery = useQuery({
    queryKey: queryKeys.organizations.list(),
    queryFn: () => tenantService.listOrganizations(0, 20),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const organizations = orgsQuery.data?.content ?? [];

  useEffect(() => {
    if (!organizations.length) return;
    const valid = activeOrgId && organizations.some((o) => o.id === activeOrgId);
    if (!valid) {
      setActiveOrg(organizations[0].id);
    }
  }, [activeOrgId, organizations, setActiveOrg]);

  const effectiveOrgId =
    activeOrgId && organizations.some((o) => o.id === activeOrgId)
      ? activeOrgId
      : organizations[0]?.id ?? null;

  const workspacesQuery = useQuery({
    queryKey: queryKeys.workspaces.list(effectiveOrgId ?? 'none'),
    queryFn: () => tenantService.listWorkspaces(effectiveOrgId!, 0, 20),
    enabled: isAuthenticated && Boolean(effectiveOrgId),
    staleTime: 60_000,
  });

  const workspaces = workspacesQuery.data?.content ?? [];

  useEffect(() => {
    if (!workspaces.length) return;
    const valid = activeWorkspaceId && workspaces.some((w) => w.id === activeWorkspaceId);
    if (!valid) {
      setActiveWorkspace(workspaces[0].id);
    }
  }, [activeWorkspaceId, setActiveWorkspace, workspaces]);

  const effectiveWorkspaceId =
    activeWorkspaceId && workspaces.some((w) => w.id === activeWorkspaceId)
      ? activeWorkspaceId
      : workspaces[0]?.id ?? null;

  const brandsQuery = useQuery({
    queryKey: queryKeys.brands.list(effectiveOrgId ?? 'none', effectiveWorkspaceId ?? 'none'),
    queryFn: () => tenantService.listBrands(effectiveOrgId!, effectiveWorkspaceId!, 0, 50),
    enabled: isAuthenticated && Boolean(effectiveOrgId) && Boolean(effectiveWorkspaceId),
    staleTime: 60_000,
  });

  const brands = brandsQuery.data?.content ?? [];

  useEffect(() => {
    if (!brands.length) {
      if (activeBrandId !== null) {
        setActiveBrand(null);
      }
      return;
    }
    const valid = activeBrandId && brands.some((b) => b.id === activeBrandId);
    if (!valid) {
      setActiveBrand(brands[0].id);
    }
  }, [activeBrandId, brands, setActiveBrand]);

  const activeOrganization = organizations.find((o) => o.id === effectiveOrgId) ?? null;
  const activeWorkspace = workspaces.find((w) => w.id === effectiveWorkspaceId) ?? null;
  const activeBrand = brands.find((b) => b.id === activeBrandId) ?? brands[0] ?? null;

  return {
    organizations,
    workspaces,
    brands,
    activeOrgId: effectiveOrgId,
    activeWorkspaceId: effectiveWorkspaceId,
    activeBrandId: activeBrand?.id ?? null,
    activeOrganization,
    activeWorkspace,
    activeBrand,
    setActiveOrg,
    setActiveWorkspace,
    setActiveBrand,
    isLoading: orgsQuery.isLoading || workspacesQuery.isLoading || brandsQuery.isLoading,
    isError: orgsQuery.isError || workspacesQuery.isError || brandsQuery.isError,
    refetchAll: async () => {
      await orgsQuery.refetch();
      if (effectiveOrgId) await workspacesQuery.refetch();
      if (effectiveOrgId && effectiveWorkspaceId) await brandsQuery.refetch();
    },
  };
}

export function useCreateBrandMutation() {
  const queryClient = useQueryClient();
  const setActiveBrand = useTenantStore((s) => s.setActiveBrand);

  return useMutation({
    mutationFn: ({
      orgId,
      workspaceId,
      payload,
    }: {
      orgId: string;
      workspaceId: string;
      payload: CreateBrandPayload;
    }) => tenantService.createBrand(orgId, workspaceId, payload),
    onSuccess: async (created, variables) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.brands.list(variables.orgId, variables.workspaceId),
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.subscription.byOrg(variables.orgId),
      });
      setActiveBrand(created.id);
    },
  });
}
