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
    CREDITS: (orgId: string) => `/organizations/${orgId}/usage/credits`,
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
  STUDIO: {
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
    START_RUN: (orgId: string, workspaceId: string, brandId: string, defId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/workflows/${defId}/runs`,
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
} as const;
