import axios, { type AxiosError } from 'axios';
import { apiClient, formatAxiosError } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { SanitizedAuthResult } from '@/lib/auth/bff-auth';
import type { ResultMessage } from '@/types/api.types';
import type {
  ChangePasswordPayload,
  LoginPayload,
  MembershipView,
  RegisterPayload,
  UpdateProfilePayload,
  UserProfileView,
} from '../types/auth.types';

function unwrapBffEnvelope<T>(payload: ResultMessage<T> | T): T {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'success' in payload &&
    'result' in payload
  ) {
    return (payload as ResultMessage<T>).result as T;
  }
  return payload as T;
}

export function sanitizeNextPath(raw: string | null | undefined): string {
  if (!raw) return '/studio';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return '/studio';
  }
  return trimmed;
}

export const authService = {
  async login(payload: LoginPayload): Promise<SanitizedAuthResult> {
    try {
      const response = await axios.post<ResultMessage<SanitizedAuthResult>>(
        API_ENDPOINTS.BFF_AUTH.LOGIN,
        payload,
        { withCredentials: true }
      );
      return unwrapBffEnvelope(response.data);
    } catch (error) {
      throw formatAxiosError(error as AxiosError<ResultMessage<unknown>>);
    }
  },

  async adminLogin(payload: LoginPayload): Promise<SanitizedAuthResult> {
    try {
      const response = await axios.post<ResultMessage<SanitizedAuthResult>>(
        API_ENDPOINTS.BFF_AUTH.ADMIN_LOGIN,
        payload,
        { withCredentials: true }
      );
      return unwrapBffEnvelope(response.data);
    } catch (error) {
      throw formatAxiosError(error as AxiosError<ResultMessage<unknown>>);
    }
  },

  async register(payload: RegisterPayload): Promise<SanitizedAuthResult> {
    try {
      const response = await axios.post<ResultMessage<SanitizedAuthResult>>(
        API_ENDPOINTS.BFF_AUTH.REGISTER,
        payload,
        { withCredentials: true }
      );
      return unwrapBffEnvelope(response.data);
    } catch (error) {
      throw formatAxiosError(error as AxiosError<ResultMessage<unknown>>);
    }
  },

  async logout(): Promise<void> {
    try {
      await axios.post(API_ENDPOINTS.BFF_AUTH.LOGOUT, {}, { withCredentials: true });
    } catch {
      // Clear local state regardless of network failure
    }
  },

  async getProfile(): Promise<UserProfileView> {
    const response = await apiClient.get<UserProfileView>(API_ENDPOINTS.USERS.ME);
    return response.data;
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<UserProfileView> {
    const response = await apiClient.patch<UserProfileView>(API_ENDPOINTS.USERS.ME, payload);
    return response.data;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    await apiClient.post(API_ENDPOINTS.USERS.PASSWORD, payload);
  },

  async acceptInvitation(token: string): Promise<MembershipView> {
    const response = await apiClient.post<MembershipView>(API_ENDPOINTS.INVITATIONS.ACCEPT, {
      token,
    });
    return response.data;
  },
};
