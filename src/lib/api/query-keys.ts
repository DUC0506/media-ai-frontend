/**
 * Centralized TanStack Query key factory for predictable cache invalidation.
 */
export const queryKeys = {
  health: {
    all: ['health'] as const,
    status: () => [...queryKeys.health.all, 'status'] as const,
  },
  auth: {
    all: ['auth'] as const,
    me: () => [...queryKeys.auth.all, 'me'] as const,
  },
  users: {
    all: ['users'] as const,
    me: () => [...queryKeys.users.all, 'me'] as const,
  },
  organizations: {
    all: ['organizations'] as const,
    list: () => [...queryKeys.organizations.all, 'list'] as const,
    detail: (orgId: string) => [...queryKeys.organizations.all, orgId] as const,
  },
  workspaces: {
    all: ['workspaces'] as const,
    list: (orgId: string) => [...queryKeys.workspaces.all, orgId, 'list'] as const,
  },
  brands: {
    all: ['brands'] as const,
    list: (orgId: string, workspaceId: string) =>
      [...queryKeys.brands.all, orgId, workspaceId, 'list'] as const,
  },
  subscription: {
    all: ['subscription'] as const,
    plans: () => [...queryKeys.subscription.all, 'plans'] as const,
    byOrg: (orgId: string) => [...queryKeys.subscription.all, orgId, 'detail'] as const,
    credits: (orgId: string) => [...queryKeys.subscription.all, orgId, 'credits'] as const,
  },
  onboarding: {
    all: ['onboarding'] as const,
    sessions: (brandId: string) => [...queryKeys.onboarding.all, brandId, 'sessions'] as const,
    session: (brandId: string, sessionId: string) =>
      [...queryKeys.onboarding.all, brandId, 'session', sessionId] as const,
  },
  brandBrain: {
    all: ['brandBrain'] as const,
    current: (brandId: string) => [...queryKeys.brandBrain.all, brandId, 'current'] as const,
    versions: (brandId: string) => [...queryKeys.brandBrain.all, brandId, 'versions'] as const,
    version: (brandId: string, versionId: string) =>
      [...queryKeys.brandBrain.all, brandId, 'version', versionId] as const,
    history: (brandId: string, versionId: string) =>
      [...queryKeys.brandBrain.all, brandId, 'history', versionId] as const,
    diff: (brandId: string, baseId: string | null, targetId: string) =>
      [...queryKeys.brandBrain.all, brandId, 'diff', baseId ?? 'parent', targetId] as const,
  },
  firstCreative: {
    all: ['firstCreative'] as const,
    list: (brandId: string) => [...queryKeys.firstCreative.all, brandId, 'list'] as const,
    detail: (brandId: string, proposalId: string) =>
      [...queryKeys.firstCreative.all, brandId, 'detail', proposalId] as const,
  },
} as const;
