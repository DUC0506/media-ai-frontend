export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  organizationName?: string;
  segment?: 'SME' | 'MID_MARKET';
  locale?: string;
  timezone?: string;
}

export interface UserProfileView {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  locale: string;
  timezone: string;
  platformRole: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  avatarUrl?: string;
  locale?: string;
  timezone?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface MembershipView {
  id: string;
  organizationId: string;
  userId: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
}
