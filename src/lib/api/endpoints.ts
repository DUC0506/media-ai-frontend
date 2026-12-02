export const API_ENDPOINTS = {
  /** Served directly on apiOrigin (`http://localhost:8080/api/health`), outside `/api/v1`. */
  HEALTH: '/api/health',
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  ADMIN_AUTH: {
    LOGIN: '/admin/auth/login',
  },
} as const;
