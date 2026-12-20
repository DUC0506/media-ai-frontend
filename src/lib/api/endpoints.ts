export const API_ENDPOINTS = {
  /** Served directly on apiOrigin (`http://localhost:8080/api/health`), outside `/api/v1`. */
  HEALTH: '/api/health',
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/users/me',
  },
  /** Same-origin Next.js BFF Route Handlers holding refreshToken in HttpOnly cookies. */
  BFF_AUTH: {
    LOGIN: '/api/auth/login',
    ADMIN_LOGIN: '/api/auth/admin-login',
    REGISTER: '/api/auth/register',
    REFRESH: '/api/auth/refresh',
    LOGOUT: '/api/auth/logout',
  },
  ADMIN_AUTH: {
    LOGIN: '/admin/auth/login',
  },
  USERS: {
    ME: '/users/me',
    PASSWORD: '/users/me/password',
  },
  ORGANIZATIONS: {
    BASE: '/organizations',
    BY_ID: (orgId: string) => `/organizations/${orgId}`,
  },
  WORKSPACES: {
    LIST: (orgId: string) => `/organizations/${orgId}/workspaces`,
    BY_ID: (orgId: string, workspaceId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}`,
  },
  BRANDS: {
    LIST: (orgId: string, workspaceId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands`,
    BY_ID: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}`,
  },
  INVITATIONS: {
    ACCEPT: '/invitations/accept',
  },
  SUBSCRIPTION: {
    PLANS: '/plans',
    BY_ORG: (orgId: string) => `/organizations/${orgId}/subscription`,
    CHANGE_PLAN: (orgId: string) => `/organizations/${orgId}/subscription/change-plan`,
    CREDITS: (orgId: string) => `/organizations/${orgId}/usage/credits`,
  },
  MEMBERS: {
    LIST: (orgId: string) => `/organizations/${orgId}/members`,
    UPDATE_ROLE: (orgId: string, memberId: string) =>
      `/organizations/${orgId}/members/${memberId}/role`,
    REMOVE: (orgId: string, memberId: string) => `/organizations/${orgId}/members/${memberId}`,
    INVITATIONS: (orgId: string) => `/organizations/${orgId}/invitations`,
    REVOKE_INVITATION: (orgId: string, invitationId: string) =>
      `/organizations/${orgId}/invitations/${invitationId}`,
  },
  COST_LEDGER: {
    ENTRIES: (orgId: string) => `/organizations/${orgId}/cost-ledger`,
    SUMMARY: (orgId: string) => `/organizations/${orgId}/cost-ledger/summary`,
    ASSET_TRACE: (orgId: string, assetId: string) =>
      `/organizations/${orgId}/cost-ledger/assets/${assetId}`,
  },
  AUDIT_LOGS: {
    LIST: (orgId: string) => `/organizations/${orgId}/audit-logs`,
  },
  EVAL: {
    SUITES: (orgId: string) => `/organizations/${orgId}/eval/suites`,
    SUITE_BY_ID: (orgId: string, suiteId: string) =>
      `/organizations/${orgId}/eval/suites/${suiteId}`,
    SUITE_CASES: (orgId: string, suiteId: string) =>
      `/organizations/${orgId}/eval/suites/${suiteId}/cases`,
    SUITE_RUNS: (orgId: string, suiteId: string) =>
      `/organizations/${orgId}/eval/suites/${suiteId}/runs`,
    RUN_BY_ID: (orgId: string, runId: string) => `/organizations/${orgId}/eval/runs/${runId}`,
    COMPARE_RUNS: (orgId: string) => `/organizations/${orgId}/eval/runs/compare`,
  },
  ASSETS: {
    LIST: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets`,
    BY_ID: (orgId: string, workspaceId: string, brandId: string, assetId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/${assetId}`,
    UPLOAD_INIT: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/upload-init`,
    UPLOAD_COMPLETE: (orgId: string, workspaceId: string, brandId: string, assetId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/${assetId}/upload-complete`,
    UPLOAD_DIRECT: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/upload`,
    DOWNLOAD_URL: (orgId: string, workspaceId: string, brandId: string, assetId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/${assetId}/download-url`,
    VERSIONS: (orgId: string, workspaceId: string, brandId: string, assetId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/${assetId}/versions`,
    VERSION_UPLOAD_INIT: (orgId: string, workspaceId: string, brandId: string, assetId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/${assetId}/versions/upload-init`,
    VERSION_UPLOAD_DIRECT: (orgId: string, workspaceId: string, brandId: string, assetId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/${assetId}/versions/upload`,
    LINKS: (orgId: string, workspaceId: string, brandId: string, assetId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/${assetId}/links`,
    LINK_BY_ID: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      assetId: string,
      linkId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/${assetId}/links/${linkId}`,
    LINKS_BY_TARGET: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/by-target`,
  },
  FOLDERS: {
    LIST: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/folders`,
    BY_ID: (orgId: string, workspaceId: string, brandId: string, folderId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/folders/${folderId}`,
  },
  JOBS: {
    LIST: (orgId: string) => `/organizations/${orgId}/jobs`,
    BY_ID: (orgId: string, jobId: string) => `/organizations/${orgId}/jobs/${jobId}`,
    CANCEL: (orgId: string, jobId: string) => `/organizations/${orgId}/jobs/${jobId}/cancel`,
    DEAD_LETTERS: (orgId: string) => `/organizations/${orgId}/jobs/dead-letters`,
    REQUEUE: (orgId: string, jobId: string) => `/organizations/${orgId}/jobs/${jobId}/requeue`,
  },
  VIDEO_STUDIO: {
    CAPABILITIES: (orgId: string) => `/organizations/${orgId}/video-studio/capabilities`,
    ESTIMATE_COST: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/videos/estimate-cost`,
    STORYBOARDS: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/videos/storyboards`,
    SCENES: (orgId: string, workspaceId: string, brandId: string, storyboardId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/storyboards/${storyboardId}/scenes`,
    VOICEOVER: (orgId: string, workspaceId: string, brandId: string, storyboardId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/storyboards/${storyboardId}/voiceover`,
    RENDER: (orgId: string, workspaceId: string, brandId: string, storyboardId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/storyboards/${storyboardId}/render`,
  },
  AUDIO_LIBRARY: {
    TRACKS: (orgId: string) => `/organizations/${orgId}/audio-library/tracks`,
  },
  ONBOARDING: {
    SESSIONS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/onboarding/sessions`,
    SESSION: (orgId: string, workspaceId: string, brandId: string, sessionId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/onboarding/sessions/${sessionId}`,
    SOURCES: (orgId: string, workspaceId: string, brandId: string, sessionId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/onboarding/sessions/${sessionId}/sources`,
    SOURCE_UPLOAD: (orgId: string, workspaceId: string, brandId: string, sessionId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/onboarding/sessions/${sessionId}/sources/upload`,
    SOURCE_SKIP: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      sessionId: string,
      sourceId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/onboarding/sessions/${sessionId}/sources/${sourceId}/skip`,
    SOURCE_RETRY: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      sessionId: string,
      sourceId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/onboarding/sessions/${sessionId}/sources/${sourceId}/retry`,
    ANALYZE: (orgId: string, workspaceId: string, brandId: string, sessionId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/onboarding/sessions/${sessionId}/analyze`,
  },
  BRAND_BRAIN: {
    CURRENT: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/current`,
    VERSIONS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions`,
    CREATE_DRAFT: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/draft`,
    VERSION: (orgId: string, workspaceId: string, brandId: string, versionId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/${versionId}`,
    HISTORY: (orgId: string, workspaceId: string, brandId: string, versionId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/${versionId}/history`,
    DIFF: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/diff`,
    ATTRIBUTE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      versionId: string,
      attributeId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/${versionId}/attributes/${attributeId}`,
    ATTRIBUTE_REJECT: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      versionId: string,
      attributeId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/${versionId}/attributes/${attributeId}/reject`,
    ATTRIBUTE_PROPOSAL: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      versionId: string,
      attributeId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/${versionId}/attributes/${attributeId}/rescan-proposal`,
    PRODUCT: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      versionId: string,
      productId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/${versionId}/products/${productId}`,
    PRODUCT_REJECT: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      versionId: string,
      productId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/${versionId}/products/${productId}/reject`,
    PRODUCT_PROPOSAL: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      versionId: string,
      productId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/${versionId}/products/${productId}/rescan-proposal`,
    CONFIRM_ALL_SOURCE_VERIFIED: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      versionId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/${versionId}/confirm-all-source-verified`,
    APPROVE: (orgId: string, workspaceId: string, brandId: string, versionId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/versions/${versionId}/approve`,
    RESCAN: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/rescan`,
    MANUAL_SETUP: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/manual-setup`,
    DIRECT_EDIT: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/direct-edit`,
  },
  FIRST_CREATIVE: {
    LIST: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/first-creative`,
    DETAIL: (orgId: string, workspaceId: string, brandId: string, proposalId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/first-creative/${proposalId}`,
    CONFIRM_PREVIEW: (orgId: string, workspaceId: string, brandId: string, proposalId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/brand-brain/first-creative/${proposalId}/confirm-preview`,
  },
  TEMPLATES: {
    LIST: (orgId: string) => `/organizations/${orgId}/creative-templates`,
    SEASONAL_SUGGESTIONS: (orgId: string) => `/organizations/${orgId}/seasonal-calendar/suggestions`,
  },
  CAMPAIGNS: {
    LIST: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns`,
    BY_ID: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}`,
    DETAIL_WORKSPACE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/workspace`,
    BRIEFS: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/briefs`,
    CONTENT_PLANS: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content-plans`,
    CONTENT_PLAN_GENERATE: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content-plans/generate`,
    CONTENT_PLAN_BY_ID: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string,
      planId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content-plans/${planId}`,
    CONTENT_PLAN_ITEMS: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string,
      planId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content-plans/${planId}/items`,
    CONTENT_PLAN_ITEM_BY_ID: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string,
      planId: string,
      itemId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content-plans/${planId}/items/${itemId}`,
    CONTENT_PLAN_ITEM_LINK_CREATIVE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string,
      planId: string,
      itemId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content-plans/${planId}/items/${itemId}/link-creative`,
    CONTENT_PLAN_ITEM_RETRY: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string,
      planId: string,
      itemId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content-plans/${planId}/items/${itemId}/retry`,
    CONTENT_PLAN_APPROVE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string,
      planId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content-plans/${planId}/approve`,
    CONTENT_PLAN_PRODUCE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string,
      planId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content-plans/${planId}/produce`,
    CONTENT_PLAN_NEXT_CYCLE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string,
      planId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content-plans/${planId}/next-cycle`,
    BRAND_CONTENT_OPERATIONS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/content-operations`,
    STRATEGY_ESTIMATE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/strategy/estimate-cost`,
    STRATEGY_GENERATE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/strategy/generate`,
    CONCEPTS_GENERATE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string,
      strategyId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/strategies/${strategyId}/concepts/generate`,
    CONCEPT_SELECT: (orgId: string, workspaceId: string, brandId: string, conceptId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/concepts/${conceptId}/select`,
  },
  CAMPAIGN_RESEARCH: {
    SOURCES: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research/sources`,
    BASE: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research`,
    PLAN: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research/plan`,
    EXECUTE: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research/execute`,
    SYNTHESIZE: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research/insights/synthesize`,
    STATUS: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research/status`,
    EVIDENCE: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research/evidence`,
    EVIDENCE_DETAIL: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string,
      evidenceId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research/evidence/${evidenceId}`,
    EVIDENCE_MANUAL: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research/evidence/manual`,
    INSIGHTS: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research/insights`,
    SELECTION: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research/selection`,
    MARKET_INTEL_BASE: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/research/market-intel`,
  },
  CREATIVE_CONTEXT: {
    PREVIEW: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/creative-context/preview`,
    BASE: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/creative-context`,
    BY_ID: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string,
      contextId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/creative-context/${contextId}`,
  },
  STUDIO: {
    ITEMS_LIST: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items`,
    ITEM_BY_ID: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}`,
    CONTENT_ESTIMATE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content/estimate-cost`,
    CONTENT_GENERATE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/content/generate`,
    ITEM_REGENERATE: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/regenerate`,
    ITEM_VARIATIONS: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/variations`,
    ITEM_REVISIONS: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/revisions`,
    ITEM_APPROVE: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/approve`,
    ITEM_REJECT: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/reject`,
    IMAGE_ESTIMATE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/images/estimate-cost`,
    IMAGE_GENERATE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      campaignId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/images/generate`,
    IMAGE_EDIT: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/images/edit`,
    IMAGE_ADAPT_SIZES: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/images/adapt-sizes`,
    IMAGE_APPLY_TYPOGRAPHY: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      itemId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/images/apply-typography`,
    COST_SUMMARY: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/cost-summary`,
    EXPORTS: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/exports`,
    EXPORT_DOWNLOAD: (orgId: string, workspaceId: string, brandId: string, exportId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/exports/${exportId}/download`,
  },
  APPROVALS: {
    WORKFLOWS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/approval-workflows`,
    DELETE_WORKFLOW: (orgId: string, workspaceId: string, brandId: string, templateId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/approval-workflows/${templateId}`,
    SUBMIT: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/submit-for-approval`,
    APPROVE_STEP: (orgId: string, workspaceId: string, brandId: string, stepId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/approvals/${stepId}/approve`,
    REJECT_STEP: (orgId: string, workspaceId: string, brandId: string, stepId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/approvals/${stepId}/reject`,
    MARK_READY: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/mark-ready-to-publish`,
  },
  REVISIONS: {
    REQUEST_CHANGES: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      itemId: string,
      revNo: number
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/revisions/${revNo}/request-changes`,
    CREATE_NEXT: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/revisions`,
    COMPARE: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/revisions/compare`,
    REOPEN: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/reopen`,
    APPROVAL_HISTORY: (orgId: string, workspaceId: string, brandId: string, itemId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/approval-history`,
  },
  QC: {
    CHANNEL_SPECS: (orgId: string) => `/organizations/${orgId}/channel-specs`,
    RUNS_FOR_REVISION: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      itemId: string,
      revNo: number
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/creative-items/${itemId}/revisions/${revNo}/qc-runs`,
    RUN_DETAIL: (orgId: string, workspaceId: string, brandId: string, runId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/qc-runs/${runId}`,
  },
  RIGHTS: {
    CLEARANCES: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      assetId: string,
      verNo: number
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/${assetId}/versions/${verNo}/rights-clearances`,
    REVOKE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      assetId: string,
      verNo: number
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/${assetId}/versions/${verNo}/rights-clearances/revoke`,
  },
  FEEDBACK: {
    RECORD: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/feedback-events`,
    LIST: (orgId: string) => `/organizations/${orgId}/feedback-events`,
  },
  GOVERNANCE: {
    BRAND_RULES: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/governance-rules`,
    BRAND_RULE_VERSIONS: (orgId: string, workspaceId: string, brandId: string, ruleId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/governance-rules/${ruleId}/versions`,
    BRAND_VERSION_ACTION: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      versionId: string,
      action:
        | 'submit'
        | 'approve'
        | 'suspend'
        | 'archive'
        | 'confirm-provenance'
        | 'verify-evidence'
        | 'revoke-evidence'
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/governance-rules/versions/${versionId}/${action}`,
    BRAND_EXCEPTIONS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/governance-rules/exceptions`,
    BRAND_EXCEPTION_REVOKE: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      exceptionId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/governance-rules/exceptions/${exceptionId}/revoke`,
    EVALUATE_PREVIEW: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/governance-rules/evaluate-preview`,
    ORG_RULES: (orgId: string) => `/organizations/${orgId}/governance-rules`,
    ORG_RULE_VERSIONS: (orgId: string, ruleId: string) =>
      `/organizations/${orgId}/governance-rules/${ruleId}/versions`,
    ORG_VERSION_ACTION: (orgId: string, versionId: string, action: 'submit' | 'approve') =>
      `/organizations/${orgId}/governance-rules/versions/${versionId}/${action}`,
  },
  COMPLIANCE: {
    LIST: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/compliance-rules`,
    APPROVE: (orgId: string, workspaceId: string, brandId: string, ruleId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/compliance-rules/${ruleId}/approve`,
  },
  INTEGRATIONS: {
    CONNECTORS: '/connectors',
    CONNECTIONS: (orgId: string) => `/organizations/${orgId}/integrations/connections`,
    CONNECTION_BY_ID: (orgId: string, connectionId: string) =>
      `/organizations/${orgId}/integrations/connections/${connectionId}`,
    CREDENTIALS: (orgId: string, connectionId: string) =>
      `/organizations/${orgId}/integrations/connections/${connectionId}/credentials`,
    TEST: (orgId: string, connectionId: string) =>
      `/organizations/${orgId}/integrations/connections/${connectionId}/test`,
    REVOKE: (orgId: string, connectionId: string) =>
      `/organizations/${orgId}/integrations/connections/${connectionId}/revoke`,
    OAUTH_START: (orgId: string, connectionId: string) =>
      `/organizations/${orgId}/integrations/connections/${connectionId}/oauth/start`,
    OAUTH_CALLBACK: (orgId: string) => `/organizations/${orgId}/integrations/oauth/callback`,
    TARGETS: (orgId: string, connectionId: string) =>
      `/organizations/${orgId}/integrations/connections/${connectionId}/targets`,
    SELECT_TARGET: (orgId: string, connectionId: string) =>
      `/organizations/${orgId}/integrations/connections/${connectionId}/target`,
    MAPPINGS: (orgId: string, connectionId: string) =>
      `/organizations/${orgId}/integrations/connections/${connectionId}/mappings`,
    SYNC_JOBS: (orgId: string, connectionId: string) =>
      `/organizations/${orgId}/integrations/connections/${connectionId}/sync-jobs`,
    WEBHOOK_EVENTS: (orgId: string, connectionId: string) =>
      `/organizations/${orgId}/integrations/connections/${connectionId}/webhook-events`,
    IMPORTS: (orgId: string) => `/organizations/${orgId}/integrations/imports`,
  },
  ZALO_OA: {
    CONFIG: (orgId: string) => `/organizations/${orgId}/integrations/zalo-oa`,
    IDENTITIES: (orgId: string) => `/organizations/${orgId}/integrations/zalo-oa/identities`,
    LINK_IDENTITY: (orgId: string) =>
      `/organizations/${orgId}/integrations/zalo-oa/identities/link`,
    UNLINK_IDENTITY: (orgId: string, userId: string) =>
      `/organizations/${orgId}/integrations/zalo-oa/identities/${userId}`,
    DISPATCH_CARD: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/integrations/zalo-oa/workspaces/${workspaceId}/brands/${brandId}/notifications/dispatch`,
  },
  TELEGRAM: {
    CONFIG: (orgId: string) => `/organizations/${orgId}/integrations/telegram`,
    AUTO_DISPATCH: (orgId: string) => `/organizations/${orgId}/integrations/telegram/auto-dispatch`,
    IDENTITIES: (orgId: string) => `/organizations/${orgId}/integrations/telegram/identities`,
    LINK_IDENTITY: (orgId: string) =>
      `/organizations/${orgId}/integrations/telegram/identities/link`,
    UNLINK_IDENTITY: (orgId: string, userId: string) =>
      `/organizations/${orgId}/integrations/telegram/identities/${userId}`,
    DISPATCH_CARD: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/integrations/telegram/workspaces/${workspaceId}/brands/${brandId}/notifications/dispatch`,
  },
  TASKS: {
    DECOMPOSE_BRIEF: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/pm/decompose-brief`,
    PROGRESS_REPORT: (orgId: string, workspaceId: string, brandId: string, campaignId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/campaigns/${campaignId}/progress-report`,
    LIST: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/tasks`,
    BY_ID: (orgId: string, workspaceId: string, brandId: string, taskId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/tasks/${taskId}`,
    STATUS: (orgId: string, workspaceId: string, brandId: string, taskId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/tasks/${taskId}/status`,
    ASSIGNEE: (orgId: string, workspaceId: string, brandId: string, taskId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/tasks/${taskId}/assignee`,
    RETRY: (orgId: string, workspaceId: string, brandId: string, taskId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/tasks/${taskId}/retry`,
    DEPENDENCIES: (orgId: string, workspaceId: string, brandId: string, taskId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/tasks/${taskId}/dependencies`,
    DEPENDENCY_BY_ID: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      taskId: string,
      dependsOnTaskId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/tasks/${taskId}/dependencies/${dependsOnTaskId}`,
    COMMENTS: (orgId: string, workspaceId: string, brandId: string, taskId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/tasks/${taskId}/comments`,
    ATTACHMENTS: (orgId: string, workspaceId: string, brandId: string, taskId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/tasks/${taskId}/attachments`,
  },
  PUBLISHING: {
    CALENDAR: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/calendar`,
    SCHEDULES: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/publish-schedules`,
    RECONCILE: (orgId: string, workspaceId: string, brandId: string, scheduleId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/publish-schedules/${scheduleId}/reconcile`,
    CANCEL: (orgId: string, workspaceId: string, brandId: string, scheduleId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/publish-schedules/${scheduleId}/cancel`,
  },
  WORKFLOWS: {
    DEFINITIONS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/workflows`,
    DEFINITION_BY_ID: (orgId: string, workspaceId: string, brandId: string, defId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/workflows/${defId}`,
    TOGGLE_ACTIVE: (orgId: string, workspaceId: string, brandId: string, defId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/workflows/${defId}/active`,
    START_RUN: (orgId: string, workspaceId: string, brandId: string, defId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/workflows/${defId}/runs`,
    LIST_RUNS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/workflow-runs`,
    RUN_DETAIL: (orgId: string, workspaceId: string, brandId: string, runId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/workflow-runs/${runId}`,
    RUN_ACTION: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      runId: string,
      action: 'pause' | 'resume' | 'cancel'
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/workflow-runs/${runId}/${action}`,
  },
  CHATOPS: {
    CHANNELS: (orgId: string) => `/organizations/${orgId}/chatops/channels`,
    LINK_TOKEN: (orgId: string) => `/organizations/${orgId}/chatops/link-token`,
    UNLINK: (orgId: string, linkId: string) => `/organizations/${orgId}/chatops/links/${linkId}/unlink`,
    RECONCILE_DELIVERY: (orgId: string, deliveryId: string) =>
      `/organizations/${orgId}/notifications/deliveries/${deliveryId}/reconcile`,
  },
  OPS: {
    REPORTS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/ops/reports`,
    WEEKLY_DIGEST_CURRENT: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/ops/weekly-digests/current`,
    WEEKLY_DIGEST_APPROVE: (orgId: string, workspaceId: string, brandId: string, digestId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/ops/weekly-digests/${digestId}/approve`,
    WEEKLY_STREAK: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/ops/weekly-digests/streak`,
  },
  VOC: {
    FEEDBACK: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/voc/feedback`,
    BATCHES: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/voc/batches`,
    ANALYSIS_RUNS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/voc/analysis-runs`,
    CLUSTERS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/voc/clusters`,
    SYNTHESIZE_INSIGHTS: (orgId: string, workspaceId: string, brandId: string, runId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/voc/analysis-runs/${runId}/insights/synthesize`,
    INSIGHTS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/voc/insights`,
    INSIGHT_OPPORTUNITIES: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      insightId: string
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/voc/insights/${insightId}/opportunities`,
    OPPORTUNITIES: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/voc/opportunities`,
    OPPORTUNITY_DISMISS: (orgId: string, workspaceId: string, brandId: string, oppId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/voc/opportunities/${oppId}/dismiss`,
    OPPORTUNITY_CONVERT: (orgId: string, workspaceId: string, brandId: string, oppId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/voc/opportunities/${oppId}/convert-to-brief`,
  },
  MARKET: {
    WATCHLISTS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/watchlists`,
    TRENDS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/trends`,
    TRENDS_SYNC: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/trends/sync`,
    COMPETITORS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/competitors`,
    COMPETITOR_ACTION: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      compId: string,
      action: 'pause' | 'resume' | 'monitor'
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/competitors/${compId}/${action}`,
    BENCHMARK_CONSENT: (orgId: string) => `/organizations/${orgId}/market/benchmark-consent`,
    BENCHMARKS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/benchmarks`,
    BENCHMARKS_COMPUTE: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/benchmarks/compute`,
    OPPORTUNITIES: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/opportunities`,
    OPPORTUNITIES_DETECT: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/opportunities/detect`,
    OPPORTUNITY_CONVERT: (orgId: string, workspaceId: string, brandId: string, oppId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/opportunities/${oppId}/convert-to-brief`,
    REPORTS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/reports`,
    REPORTS_GENERATE: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/market/reports/generate`,
  },
  PERFORMANCE: {
    SOURCES: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/sources`,
    SOURCES_HEALTH: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/sources/health`,
    SOURCE_CONSENT: (orgId: string, workspaceId: string, brandId: string, connId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/sources/${connId}/consent`,
    SOURCE_SYNC: (orgId: string, workspaceId: string, brandId: string, connId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/sources/${connId}/sync`,
    MANUAL_ENTRIES: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/manual-entries`,
    METRIC_DEFINITIONS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/metric-definitions`,
    OBSERVATIONS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/observations`,
    RECONCILE: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/reconcile`,
    RECONCILIATIONS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/reconciliations`,
    FATIGUE: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/analytics/fatigue`,
    VIDEO_RETENTION: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/analytics/video-retention`,
    ANOMALIES: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/anomalies`,
    ANOMALY_ACK: (orgId: string, workspaceId: string, brandId: string, id: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/anomalies/${id}/acknowledge`,
    EXPERIMENTS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/experiments`,
    EXPERIMENT_VARIANTS: (orgId: string, workspaceId: string, brandId: string, id: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/experiments/${id}/variants`,
    EXPERIMENT_TRANSITION: (orgId: string, workspaceId: string, brandId: string, id: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/experiments/${id}/transition`,
    EXPERIMENT_EVALUATE: (orgId: string, workspaceId: string, brandId: string, id: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/experiments/${id}/evaluate`,
    EXPERIMENT_EVALUATIONS: (orgId: string, workspaceId: string, brandId: string, id: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/experiments/${id}/evaluations`,
    SIGNALS_RELIABILITY: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/signals/reliability`,
    RECOMMENDATIONS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/recommendations`,
    RECOMMENDATIONS_GENERATE: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/recommendations/generate`,
    RECOMMENDATION_ACTION: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      id: string,
      action: 'accept' | 'manual-execution' | 'dismiss'
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/recommendations/${id}/${action}`,
    REPORTS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/reports`,
    REPORTS_GENERATE: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/reports/generate`,
    REPORT_REDACT: (orgId: string, workspaceId: string, brandId: string, id: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/reports/${id}/redact`,
    ALERT_RULES: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/alert-rules`,
    ALERTS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/alerts`,
    ALERT_ACK: (orgId: string, workspaceId: string, brandId: string, id: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/performance/alerts/${id}/acknowledge`,
  },
  MEMORY: {
    ITEMS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/items`,
    ITEM_BY_ID: (orgId: string, workspaceId: string, brandId: string, id: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/items/${id}`,
    ITEM_ACTION: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      id: string,
      action: 'confirm' | 'reject' | 'deprecate'
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/items/${id}/${action}`,
    ITEM_LEGAL_HOLD: (orgId: string, workspaceId: string, brandId: string, id: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/items/${id}/legal-hold`,
    ITEM_VERSIONS: (orgId: string, workspaceId: string, brandId: string, id: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/items/${id}/versions`,
    SETTINGS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/settings`,
    AUDIT_EVENTS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/audit-events`,
    CONTEXT_PREVIEW: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/context/preview`,
    CONTEXT_SNAPSHOTS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/context/snapshots`,
    SIGNALS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/signals`,
    REVISION_PATTERNS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/revision-patterns`,
    RULE_SUGGESTIONS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/rule-suggestions`,
    RULE_SUGGESTION_ACTION: (
      orgId: string,
      workspaceId: string,
      brandId: string,
      id: string,
      action: 'promote' | 'dismiss'
    ) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/rule-suggestions/${id}/${action}`,
    SIMILARITY_CHECK: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/similarity/check`,
    SIMILARITY_CHECKS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/similarity/checks`,
    DIVERSITY_LATEST: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/diversity/latest`,
    REUSABLE_ASSETS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/assets/reusable`,
    EFFECTIVENESS_LATEST: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/effectiveness/latest`,
    EFFECTIVENESS_SNAPSHOTS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/effectiveness/snapshots`,
    RETENTION_PURGE_RUNS: (orgId: string, workspaceId: string, brandId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/memory/retention/purge-runs`,
  },
  ADMIN: {
    PLANS: '/admin/plans',
    PLAN_QUOTAS: (planId: string) => `/admin/plans/${planId}/quotas`,
    ORGANIZATIONS: '/admin/organizations',
    ORG_PLAN: (orgId: string) => `/admin/organizations/${orgId}/plan`,
    ORG_STATUS: (orgId: string) => `/admin/organizations/${orgId}/status`,
    ORG_QUOTAS: (orgId: string) => `/admin/organizations/${orgId}/quotas`,
    ORG_ENTITLEMENTS: (orgId: string) => `/admin/organizations/${orgId}/entitlements`,
    ORG_CREDITS_ADJUST: (orgId: string) => `/admin/organizations/${orgId}/credits/adjust`,
    USERS: '/admin/users',
    USER_STATUS: (userId: string) => `/admin/users/${userId}/status`,
    AI_PROVIDERS: '/admin/ai/providers',
    AI_PROVIDER_BY_ID: (profileId: string) => `/admin/ai/providers/${profileId}`,
    DEAD_LETTERS: '/admin/jobs/dead-letters',
    AUDIT_LOGS: '/admin/audit-logs',
    BRAND_BRAIN_RECONCILIATIONS: '/admin/brand-brain/reconciliations',
    BRAND_BRAIN_RESOLVE: (proposalId: string) =>
      `/admin/brand-brain/reconciliations/${proposalId}/resolve`,
    STUDIO_RECONCILE: (reservationId: string) => `/admin/studio/reconcile/${reservationId}`,
    VOC_RESOLVE_UNCERTAIN: (runId: string, attemptId: string) =>
      `/admin/voc/analysis-runs/${runId}/attempts/${attemptId}/resolve-uncertain`,
    MARKET_SOURCE_POLICIES: '/admin/market/source-policies',
    MARKET_POLICY_STATUS: (policyId: string) => `/admin/market/source-policies/${policyId}/status`,
    GOVERNANCE_RULES: '/admin/governance-rules',
    GOVERNANCE_APPROVE_VERSION: (versionId: string) =>
      `/admin/governance-rules/versions/${versionId}/approve`,
  },
  MCP: {
    CONNECTIONS: '/mcp/connections',
    CONNECTION_BY_ID: (connectionId: string) => `/mcp/connections/${connectionId}`,
    REVOKE_CONNECTION: (connectionId: string) => `/mcp/connections/${connectionId}/revoke`,
    ACTION_BY_ID: (actionId: string) => `/mcp/actions/${actionId}`,
    CONFIRM_ACTION: (actionId: string) => `/mcp/actions/${actionId}/confirm`,
    REJECT_ACTION: (actionId: string) => `/mcp/actions/${actionId}/reject`,
  },
} as const;
