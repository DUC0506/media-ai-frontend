import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  BrandView,
  CreateBrandPayload,
  CreateOrganizationPayload,
  CreateWorkspacePayload,
  OrganizationView,
  WorkspaceView,
} from '../types/tenant.types';

export const tenantService = {
  async listOrganizations(page = 0, size = 20): Promise<PageResponse<OrganizationView>> {
    const response = await apiClient.get<PageResponse<OrganizationView>>(
      API_ENDPOINTS.ORGANIZATIONS.BASE,
      { params: { page, size } }
    );
    return response.data;
  },

  async createOrganization(payload: CreateOrganizationPayload): Promise<OrganizationView> {
    const response = await apiClient.post<OrganizationView>(
      API_ENDPOINTS.ORGANIZATIONS.BASE,
      payload
    );
    return response.data;
  },

  async listWorkspaces(orgId: string, page = 0, size = 20): Promise<PageResponse<WorkspaceView>> {
    const response = await apiClient.get<PageResponse<WorkspaceView>>(
      API_ENDPOINTS.WORKSPACES.LIST(orgId),
      { params: { page, size } }
    );
    return response.data;
  },

  async createWorkspace(orgId: string, payload: CreateWorkspacePayload): Promise<WorkspaceView> {
    const response = await apiClient.post<WorkspaceView>(
      API_ENDPOINTS.WORKSPACES.LIST(orgId),
      payload
    );
    return response.data;
  },

  async listBrands(
    orgId: string,
    workspaceId: string,
    page = 0,
    size = 50
  ): Promise<PageResponse<BrandView>> {
    const response = await apiClient.get<PageResponse<BrandView>>(
      API_ENDPOINTS.BRANDS.LIST(orgId, workspaceId),
      { params: { page, size } }
    );
    return response.data;
  },

  async createBrand(
    orgId: string,
    workspaceId: string,
    payload: CreateBrandPayload
  ): Promise<BrandView> {
    const response = await apiClient.post<BrandView>(
      API_ENDPOINTS.BRANDS.LIST(orgId, workspaceId),
      payload
    );
    return response.data;
  },
};
