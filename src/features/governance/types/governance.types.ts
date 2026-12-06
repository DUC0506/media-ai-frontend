export type GovernanceRuleCategory =
  | 'BRAND_IDENTITY'
  | 'VISUAL_GOVERNANCE'
  | 'CONTENT_GOVERNANCE'
  | 'PRODUCT_GOVERNANCE'
  | 'LEGAL_COMPLIANCE';

export type GovernanceRuleScope =
  | 'SYSTEM_DEFAULT'
  | 'ORGANIZATION'
  | 'BRAND'
  | 'CHANNEL'
  | 'PRODUCT';

export type GovernanceRuleSeverity = 'INFO' | 'WARN' | 'BLOCK';

export type GovernanceRuleProvenance =
  | 'SOURCE_VERIFIED'
  | 'AI_INFERRED'
  | 'USER_CONFIRMED'
  | 'UNKNOWN';

export type GovernanceExceptionTargetType = 'CREATIVE_REVISION' | 'ASSET_VERSION';

export type ComplianceRuleSource = 'LEGAL_TEMPLATE' | 'BRAND_POLICY' | 'INDUSTRY_STANDARD';

export interface BrandGovernanceRule {
  id: string;
  organizationId: string | null;
  brandId: string | null;
  ruleKey: string;
  name: string;
  category: GovernanceRuleCategory | string;
  scope: GovernanceRuleScope | string;
  scopeTarget: string | null;
  legacyComplianceRuleId: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface BrandGovernanceRuleVersion {
  id: string;
  organizationId: string | null;
  ruleId: string;
  versionNo: number;
  status: string;
  mandatory: boolean;
  lockedElement: boolean;
  provenance: GovernanceRuleProvenance | string;
  severity: GovernanceRuleSeverity | string;
  priority: number;
  definition: Record<string, unknown>;
  legalReference: string | null;
  locale: string | null;
  evidenceSourceRef: string | null;
  evidenceStatus: string | null;
  lockVersion: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface RuleWithVersionsView {
  rule: BrandGovernanceRule;
  versions: BrandGovernanceRuleVersion[];
}

export interface BrandGovernanceException {
  id: string;
  organizationId: string;
  brandId: string;
  ruleId: string;
  ruleVersionId: string;
  targetType: GovernanceExceptionTargetType | string;
  targetId: string;
  reason: string;
  authorizedBy: string;
  authorizedAt: string;
  expiresAt: string | null;
  revokedBy: string | null;
  revokedAt: string | null;
  lockVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface GovernanceRuleFinding {
  ruleId: string | null;
  ruleVersionId: string | null;
  ruleKey: string | null;
  category: GovernanceRuleCategory | string | null;
  severity: GovernanceRuleSeverity | string | null;
  mandatory: boolean;
  status: string;
  exempted: boolean;
  exceptionId: string | null;
  message: string | null;
  matchedTerms: string[];
  missingDisclaimers: string[];
  conflictingRuleVersionIds: string[];
  evidenceRevokedReviewRequired: boolean;
}

export interface GovernanceRuleEvaluationResult {
  passed: boolean;
  hasBlockingViolations: boolean;
  hasMandatoryConflicts: boolean;
  evaluatedVersionIds: string[];
  skippedNonTextRuleVersionIds: string[];
  findings: GovernanceRuleFinding[];
}

export interface BrandComplianceRule {
  id: string;
  organizationId: string;
  brandId: string;
  ruleSource: ComplianceRuleSource | string;
  industryCategory: string;
  legalReference: string | null;
  prohibitedTerms: string[];
  requiredDisclaimers: string[];
  locale: string | null;
  status: string;
  versionNo: number;
  approvedBy: string | null;
  approvedAt: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGovernanceRulePayload {
  ruleKey: string;
  name: string;
  category: GovernanceRuleCategory;
  scope: GovernanceRuleScope;
  scopeTarget?: string | null;
  mandatory: boolean;
  lockedElement: boolean;
  provenance?: GovernanceRuleProvenance;
  severity?: GovernanceRuleSeverity;
  priority?: number;
  definition?: Record<string, unknown>;
  legalReference?: string | null;
  locale?: string | null;
  evidenceSourceRef?: string | null;
  evidenceSnapshotText?: string | null;
}

export interface ApproveRuleVersionPayload {
  changeReason?: string;
  confirmProvenance?: boolean;
  expectedBaselineVersionNo?: number | null;
  expectedLockVersion: number;
}

export interface GrantExceptionPayload {
  ruleVersionId: string;
  targetType: GovernanceExceptionTargetType;
  targetId: string;
  reason: string;
}

export interface EvaluatePreviewPayload {
  text: string;
  channel?: string | null;
  productKey?: string | null;
  targetType?: GovernanceExceptionTargetType | null;
  targetId?: string | null;
}

export interface CreateComplianceRulePayload {
  ruleSource?: ComplianceRuleSource;
  industryCategory: string;
  legalReference?: string | null;
  prohibitedTerms?: string[];
  requiredDisclaimers?: string[];
  locale?: string | null;
}
