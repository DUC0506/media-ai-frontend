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
    DOWNLOAD_URL: (orgId: string, workspaceId: string, brandId: string, assetId: string) =>
      `/organizations/${orgId}/workspaces/${workspaceId}/brands/${brandId}/assets/${assetId}/download-url`,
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
} as const;
