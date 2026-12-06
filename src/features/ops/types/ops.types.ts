export type OpsReportType =
  | 'DAILY_STANDUP'
  | 'WEEKLY_OPS'
  | 'CAMPAIGN_SUMMARY'
  | 'EXECUTIVE_DIGEST';

export interface OpsProgressReport {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  campaignId: string | null;
  reportType: OpsReportType | string;
  periodStart: string;
  periodEnd: string;
  summaryMarkdown: string;
  metricsJson: Record<string, unknown>;
  generatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyPlanDigest {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  weekStartDate: string;
  status: string;
  digestJson: Record<string, unknown>;
  submittedAt: string | null;
  approvedByUserId: string | null;
  approvedAt: string | null;
  cutoffPolicyConfirmed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyApprovalStreak {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  currentStreak: number;
  longestStreak: number;
  lastApprovedWeekStart: string | null;
  cutoffPolicyConfirmed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DigestApprovalResult {
  digest: WeeklyPlanDigest;
  streak: WeeklyApprovalStreak;
}

export interface GenerateReportPayload {
  campaignId?: string | null;
  reportType: OpsReportType;
  periodStart: string;
  periodEnd: string;
}
