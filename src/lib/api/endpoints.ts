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
} as const;
