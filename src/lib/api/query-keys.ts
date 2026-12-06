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
  seasonal: {
    all: ['seasonal'] as const,
    suggestions: (orgId: string) => [...queryKeys.seasonal.all, orgId, 'suggestions'] as const,
  },
  campaigns: {
    all: ['campaigns'] as const,
    list: (brandId: string) => [...queryKeys.campaigns.all, brandId, 'list'] as const,
    workspace: (brandId: string, campaignId: string) =>
      [...queryKeys.campaigns.all, brandId, campaignId, 'workspace'] as const,
    costSummary: (brandId: string, campaignId: string) =>
      [...queryKeys.campaigns.all, brandId, campaignId, 'costSummary'] as const,
  },
  studio: {
    all: ['studio'] as const,
    revisions: (brandId: string, itemId: string) =>
      [...queryKeys.studio.all, brandId, itemId, 'revisions'] as const,
  },
  folders: {
    all: ['folders'] as const,
    list: (brandId: string) => [...queryKeys.folders.all, brandId, 'list'] as const,
  },
  assets: {
    all: ['assets'] as const,
    list: (brandId: string, filtersKey: string) =>
      [...queryKeys.assets.all, brandId, 'list', filtersKey] as const,
    detail: (brandId: string, assetId: string) =>
      [...queryKeys.assets.all, brandId, 'detail', assetId] as const,
    versions: (brandId: string, assetId: string) =>
      [...queryKeys.assets.all, brandId, 'versions', assetId] as const,
    links: (brandId: string, assetId: string) =>
      [...queryKeys.assets.all, brandId, 'links', assetId] as const,
  },
  jobs: {
    all: ['jobs'] as const,
    list: (orgId: string, filtersKey: string) =>
      [...queryKeys.jobs.all, orgId, 'list', filtersKey] as const,
    detail: (orgId: string, jobId: string) =>
      [...queryKeys.jobs.all, orgId, 'detail', jobId] as const,
    deadLetters: (orgId: string, page: number) =>
      [...queryKeys.jobs.all, orgId, 'deadLetters', page] as const,
  },
  videoStudio: {
    all: ['videoStudio'] as const,
    capabilities: (orgId: string) => [...queryKeys.videoStudio.all, orgId, 'capabilities'] as const,
  },
  audioLibrary: {
    all: ['audioLibrary'] as const,
    tracks: (orgId: string) => [...queryKeys.audioLibrary.all, orgId, 'tracks'] as const,
  },
} as const;
