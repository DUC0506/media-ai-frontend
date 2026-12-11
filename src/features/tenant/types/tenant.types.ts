export type CustomerSegment = 'SME' | 'MID_MARKET';

export interface OrganizationView {
  id: string;
  name: string;
  slug: string;
  segment: CustomerSegment | string;
  status: string;
  strictGovernanceFourEyes: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceView {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  defaultLocale: string;
  timezone: string;
  status: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface BrandView {
  id: string;
  organizationId: string;
  workspaceId: string;
  name: string;
  slug: string;
  industry: string | null;
  websiteUrl: string | null;
  primaryLanguage: string;
  status: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrganizationPayload {
  name: string;
  slug?: string;
  segment?: CustomerSegment;
}

export interface CreateWorkspacePayload {
  name: string;
  slug?: string;
  defaultLocale?: string;
  timezone?: string;
}

export interface CreateBrandPayload {
  name: string;
  slug?: string;
  industry?: string;
  websiteUrl?: string;
  primaryLanguage?: string;
}
