import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type {
  ApproveRuleVersionPayload,
  BrandComplianceRule,
  BrandGovernanceException,
  BrandGovernanceRuleVersion,
  CreateComplianceRulePayload,
  CreateGovernanceRulePayload,
  EvaluatePreviewPayload,
  GovernanceRuleEvaluationResult,
  GrantExceptionPayload,
  RuleWithVersionsView,
} from '../types/governance.types';

export const governanceService = {
  async listBrandRules(scope: BrandScope): Promise<RuleWithVersionsView[]> {
    const res = await apiClient.get<RuleWithVersionsView[]>(
      API_ENDPOINTS.GOVERNANCE.BRAND_RULES(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async createBrandRule(
    scope: BrandScope,
    payload: CreateGovernanceRulePayload
  ): Promise<RuleWithVersionsView> {
    const res = await apiClient.post<RuleWithVersionsView>(
      API_ENDPOINTS.GOVERNANCE.BRAND_RULES(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async listOrgRules(orgId: string): Promise<RuleWithVersionsView[]> {
    const res = await apiClient.get<RuleWithVersionsView[]>(
      API_ENDPOINTS.GOVERNANCE.ORG_RULES(orgId)
    );
    return res.data;
  },

  async createOrgRule(
    orgId: string,
    payload: CreateGovernanceRulePayload
  ): Promise<RuleWithVersionsView> {
    const res = await apiClient.post<RuleWithVersionsView>(
      API_ENDPOINTS.GOVERNANCE.ORG_RULES(orgId),
      payload
    );
    return res.data;
  },

  async submitBrandVersion(
    scope: BrandScope,
    versionId: string,
    expectedLockVersion?: number | null
  ): Promise<BrandGovernanceRuleVersion> {
    const res = await apiClient.post<BrandGovernanceRuleVersion>(
      API_ENDPOINTS.GOVERNANCE.BRAND_VERSION_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId,
        'submit'
      ),
      { expectedLockVersion }
    );
    return res.data;
  },

  async approveBrandVersion(
    scope: BrandScope,
    versionId: string,
    payload: ApproveRuleVersionPayload
  ): Promise<BrandGovernanceRuleVersion> {
    const res = await apiClient.post<BrandGovernanceRuleVersion>(
      API_ENDPOINTS.GOVERNANCE.BRAND_VERSION_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId,
        'approve'
      ),
      payload
    );
    return res.data;
  },

  async suspendBrandVersion(
    scope: BrandScope,
    versionId: string,
    expectedLockVersion: number
  ): Promise<BrandGovernanceRuleVersion> {
    const res = await apiClient.post<BrandGovernanceRuleVersion>(
      API_ENDPOINTS.GOVERNANCE.BRAND_VERSION_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId,
        'suspend'
      ),
      { expectedLockVersion }
    );
    return res.data;
  },

  async verifyBrandEvidence(
    scope: BrandScope,
    versionId: string,
    expectedLockVersion: number,
    reviewNote?: string
  ): Promise<BrandGovernanceRuleVersion> {
    const res = await apiClient.post<BrandGovernanceRuleVersion>(
      API_ENDPOINTS.GOVERNANCE.BRAND_VERSION_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId,
        'verify-evidence'
      ),
      { expectedLockVersion, reviewNote }
    );
    return res.data;
  },

  async submitOrgVersion(
    orgId: string,
    versionId: string,
    expectedLockVersion?: number | null
  ): Promise<BrandGovernanceRuleVersion> {
    const res = await apiClient.post<BrandGovernanceRuleVersion>(
      API_ENDPOINTS.GOVERNANCE.ORG_VERSION_ACTION(orgId, versionId, 'submit'),
      { expectedLockVersion }
    );
    return res.data;
  },

  async approveOrgVersion(
    orgId: string,
    versionId: string,
    payload: ApproveRuleVersionPayload
  ): Promise<BrandGovernanceRuleVersion> {
    const res = await apiClient.post<BrandGovernanceRuleVersion>(
      API_ENDPOINTS.GOVERNANCE.ORG_VERSION_ACTION(orgId, versionId, 'approve'),
      payload
    );
    return res.data;
  },

  async listExceptions(scope: BrandScope): Promise<BrandGovernanceException[]> {
    const res = await apiClient.get<BrandGovernanceException[]>(
      API_ENDPOINTS.GOVERNANCE.BRAND_EXCEPTIONS(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async grantException(
    scope: BrandScope,
    payload: GrantExceptionPayload
  ): Promise<BrandGovernanceException> {
    const res = await apiClient.post<BrandGovernanceException>(
      API_ENDPOINTS.GOVERNANCE.BRAND_EXCEPTIONS(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async revokeException(scope: BrandScope, exceptionId: string): Promise<BrandGovernanceException> {
    const res = await apiClient.post<BrandGovernanceException>(
      API_ENDPOINTS.GOVERNANCE.BRAND_EXCEPTION_REVOKE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        exceptionId
      )
    );
    return res.data;
  },

  async evaluatePreview(
    scope: BrandScope,
    payload: EvaluatePreviewPayload
  ): Promise<GovernanceRuleEvaluationResult> {
    const res = await apiClient.post<GovernanceRuleEvaluationResult>(
      API_ENDPOINTS.GOVERNANCE.EVALUATE_PREVIEW(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async listComplianceRules(scope: BrandScope): Promise<BrandComplianceRule[]> {
    const res = await apiClient.get<BrandComplianceRule[]>(
      API_ENDPOINTS.COMPLIANCE.LIST(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async createComplianceRule(
    scope: BrandScope,
    payload: CreateComplianceRulePayload
  ): Promise<BrandComplianceRule> {
    const res = await apiClient.post<BrandComplianceRule>(
      API_ENDPOINTS.COMPLIANCE.LIST(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async approveComplianceRule(scope: BrandScope, ruleId: string): Promise<BrandComplianceRule> {
    const res = await apiClient.post<BrandComplianceRule>(
      API_ENDPOINTS.COMPLIANCE.APPROVE(scope.orgId, scope.workspaceId, scope.brandId, ruleId)
    );
    return res.data;
  },
};
