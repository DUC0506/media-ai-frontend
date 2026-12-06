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
  approvals: {
    all: ['approvals'] as const,
    workflows: (brandId: string) => [...queryKeys.approvals.all, brandId, 'workflows'] as const,
    history: (brandId: string, itemId: string) =>
      [...queryKeys.approvals.all, brandId, itemId, 'history'] as const,
  },
  revisions: {
    all: ['revisions'] as const,
    compare: (brandId: string, itemId: string, fromRev: number, toRev: number) =>
      [...queryKeys.revisions.all, brandId, itemId, 'compare', fromRev, toRev] as const,
  },
  qc: {
    all: ['qc'] as const,
    channelSpecs: (orgId: string) => [...queryKeys.qc.all, orgId, 'channelSpecs'] as const,
    runs: (brandId: string, itemId: string, revNo: number) =>
      [...queryKeys.qc.all, brandId, itemId, revNo, 'runs'] as const,
    runDetail: (brandId: string, runId: string) =>
      [...queryKeys.qc.all, brandId, 'runDetail', runId] as const,
  },
  rights: {
    all: ['rights'] as const,
    history: (brandId: string, assetId: string, verNo: number) =>
      [...queryKeys.rights.all, brandId, assetId, verNo, 'history'] as const,
  },
  feedback: {
    all: ['feedback'] as const,
    list: (orgId: string, filtersKey: string) =>
      [...queryKeys.feedback.all, orgId, 'list', filtersKey] as const,
  },
  governance: {
    all: ['governance'] as const,
    brandRules: (brandId: string) => [...queryKeys.governance.all, 'brand', brandId] as const,
    orgRules: (orgId: string) => [...queryKeys.governance.all, 'org', orgId] as const,
    exceptions: (brandId: string) =>
      [...queryKeys.governance.all, 'exceptions', brandId] as const,
  },
  compliance: {
    all: ['compliance'] as const,
    list: (brandId: string) => [...queryKeys.compliance.all, brandId] as const,
  },
  integrations: {
    all: ['integrations'] as const,
    connectors: () => [...queryKeys.integrations.all, 'connectors'] as const,
    connections: (orgId: string) =>
      [...queryKeys.integrations.all, orgId, 'connections'] as const,
    syncJobs: (orgId: string, connectionId: string) =>
      [...queryKeys.integrations.all, orgId, 'syncJobs', connectionId] as const,
    imports: (orgId: string) => [...queryKeys.integrations.all, orgId, 'imports'] as const,
  },
  zaloOa: {
    all: ['zaloOa'] as const,
    identities: (orgId: string) => [...queryKeys.zaloOa.all, orgId, 'identities'] as const,
  },
  tasks: {
    all: ['tasks'] as const,
    list: (brandId: string, filtersKey: string) =>
      [...queryKeys.tasks.all, brandId, 'list', filtersKey] as const,
    progress: (brandId: string, campaignId: string) =>
      [...queryKeys.tasks.all, brandId, 'progress', campaignId] as const,
  },
  publishing: {
    all: ['publishing'] as const,
    calendar: (brandId: string, fromIso: string, toIso: string) =>
      [...queryKeys.publishing.all, brandId, 'calendar', fromIso, toIso] as const,
  },
  ops: {
    all: ['ops'] as const,
    reports: (brandId: string, page: number) =>
      [...queryKeys.ops.all, brandId, 'reports', page] as const,
    weeklyDigest: (brandId: string) =>
      [...queryKeys.ops.all, brandId, 'weeklyDigest'] as const,
    weeklyStreak: (brandId: string) =>
      [...queryKeys.ops.all, brandId, 'weeklyStreak'] as const,
  },
} as const;
