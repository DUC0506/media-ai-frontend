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
    brandItems: (brandId: string) => [...queryKeys.studio.all, brandId, 'items'] as const,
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
  telegram: {
    all: ['telegram'] as const,
    config: (orgId: string) => [...queryKeys.telegram.all, orgId, 'config'] as const,
    identities: (orgId: string) => [...queryKeys.telegram.all, orgId, 'identities'] as const,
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
  voc: {
    all: ['voc'] as const,
    batches: (brandId: string) => [...queryKeys.voc.all, brandId, 'batches'] as const,
    clusters: (brandId: string) => [...queryKeys.voc.all, brandId, 'clusters'] as const,
    insights: (brandId: string) => [...queryKeys.voc.all, brandId, 'insights'] as const,
    opportunities: (brandId: string) =>
      [...queryKeys.voc.all, brandId, 'opportunities'] as const,
  },
  market: {
    all: ['market'] as const,
    watchlists: (brandId: string) => [...queryKeys.market.all, brandId, 'watchlists'] as const,
    trends: (brandId: string) => [...queryKeys.market.all, brandId, 'trends'] as const,
    competitors: (brandId: string) => [...queryKeys.market.all, brandId, 'competitors'] as const,
    consent: (orgId: string) => [...queryKeys.market.all, orgId, 'consent'] as const,
    benchmarks: (brandId: string) => [...queryKeys.market.all, brandId, 'benchmarks'] as const,
    opportunities: (brandId: string) =>
      [...queryKeys.market.all, brandId, 'opportunities'] as const,
    reports: (brandId: string) => [...queryKeys.market.all, brandId, 'reports'] as const,
  },
  performance: {
    all: ['performance'] as const,
    sourcesHealth: (brandId: string) =>
      [...queryKeys.performance.all, brandId, 'sourcesHealth'] as const,
    metricDefinitions: (brandId: string) =>
      [...queryKeys.performance.all, brandId, 'metricDefinitions'] as const,
    observations: (brandId: string) =>
      [...queryKeys.performance.all, brandId, 'observations'] as const,
    reconciliations: (brandId: string) =>
      [...queryKeys.performance.all, brandId, 'reconciliations'] as const,
    fatigue: (brandId: string) => [...queryKeys.performance.all, brandId, 'fatigue'] as const,
    videoRetention: (brandId: string) =>
      [...queryKeys.performance.all, brandId, 'videoRetention'] as const,
    anomalies: (brandId: string) => [...queryKeys.performance.all, brandId, 'anomalies'] as const,
    signalsReliability: (brandId: string) =>
      [...queryKeys.performance.all, brandId, 'signalsReliability'] as const,
    experiments: (brandId: string) =>
      [...queryKeys.performance.all, brandId, 'experiments'] as const,
    experimentEvaluations: (brandId: string, experimentId: string) =>
      [...queryKeys.performance.all, brandId, 'experimentEvaluations', experimentId] as const,
    recommendations: (brandId: string) =>
      [...queryKeys.performance.all, brandId, 'recommendations'] as const,
    reports: (brandId: string) => [...queryKeys.performance.all, brandId, 'reports'] as const,
    alerts: (brandId: string) => [...queryKeys.performance.all, brandId, 'alerts'] as const,
  },
  memory: {
    all: ['memory'] as const,
    items: (brandId: string, lifecycleStatus?: string) =>
      [...queryKeys.memory.all, brandId, 'items', lifecycleStatus ?? 'ALL'] as const,
    settings: (brandId: string) => [...queryKeys.memory.all, brandId, 'settings'] as const,
    auditEvents: (brandId: string) => [...queryKeys.memory.all, brandId, 'auditEvents'] as const,
    contextSnapshots: (brandId: string) =>
      [...queryKeys.memory.all, brandId, 'contextSnapshots'] as const,
    signals: (brandId: string) => [...queryKeys.memory.all, brandId, 'signals'] as const,
    revisionPatterns: (brandId: string) =>
      [...queryKeys.memory.all, brandId, 'revisionPatterns'] as const,
    ruleSuggestions: (brandId: string) =>
      [...queryKeys.memory.all, brandId, 'ruleSuggestions'] as const,
    similarityChecks: (brandId: string) =>
      [...queryKeys.memory.all, brandId, 'similarityChecks'] as const,
    diversityLatest: (brandId: string) =>
      [...queryKeys.memory.all, brandId, 'diversityLatest'] as const,
    reusableAssets: (brandId: string) =>
      [...queryKeys.memory.all, brandId, 'reusableAssets'] as const,
    effectivenessLatest: (brandId: string) =>
      [...queryKeys.memory.all, brandId, 'effectivenessLatest'] as const,
    purgeRuns: (brandId: string) => [...queryKeys.memory.all, brandId, 'purgeRuns'] as const,
  },
  team: {
    all: ['team'] as const,
    members: (orgId: string) => [...queryKeys.team.all, orgId, 'members'] as const,
    invitations: (orgId: string) => [...queryKeys.team.all, orgId, 'invitations'] as const,
  },
  costLedger: {
    all: ['costLedger'] as const,
    summary: (orgId: string) => [...queryKeys.costLedger.all, orgId, 'summary'] as const,
    entries: (orgId: string, filtersKey: string) =>
      [...queryKeys.costLedger.all, orgId, 'entries', filtersKey] as const,
    assetTrace: (orgId: string, assetId: string) =>
      [...queryKeys.costLedger.all, orgId, 'assetTrace', assetId] as const,
  },
  auditLogs: {
    all: ['auditLogs'] as const,
    list: (orgId: string, filtersKey: string) =>
      [...queryKeys.auditLogs.all, orgId, filtersKey] as const,
  },
  eval: {
    all: ['eval'] as const,
    suites: (orgId: string) => [...queryKeys.eval.all, orgId, 'suites'] as const,
    suiteDetail: (orgId: string, suiteId: string) =>
      [...queryKeys.eval.all, orgId, 'suite', suiteId] as const,
    runs: (orgId: string, suiteId: string) =>
      [...queryKeys.eval.all, orgId, 'runs', suiteId] as const,
    runDetail: (orgId: string, runId: string) =>
      [...queryKeys.eval.all, orgId, 'run', runId] as const,
    compare: (orgId: string, baselineId: string, candidateId: string) =>
      [...queryKeys.eval.all, orgId, 'compare', baselineId, candidateId] as const,
  },
  admin: {
    all: ['admin'] as const,
    plans: () => [...queryKeys.admin.all, 'plans'] as const,
    organizations: () => [...queryKeys.admin.all, 'organizations'] as const,
    users: () => [...queryKeys.admin.all, 'users'] as const,
    aiProviders: () => [...queryKeys.admin.all, 'aiProviders'] as const,
    deadLetters: () => [...queryKeys.admin.all, 'deadLetters'] as const,
    auditLogs: (filtersKey: string) => [...queryKeys.admin.all, 'auditLogs', filtersKey] as const,
    brandBrainReconciliations: () =>
      [...queryKeys.admin.all, 'brandBrainReconciliations'] as const,
    marketPolicies: () => [...queryKeys.admin.all, 'marketPolicies'] as const,
    governanceRules: () => [...queryKeys.admin.all, 'governanceRules'] as const,
  },
} as const;
