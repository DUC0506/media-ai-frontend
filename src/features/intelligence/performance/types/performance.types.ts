export type SourcePlatform =
  | 'META_ADS'
  | 'TIKTOK_ADS'
  | 'YOUTUBE_ANALYTICS'
  | 'GOOGLE_ANALYTICS'
  | 'WEB_CONVERSION'
  | 'COMMERCE_ORDERS'
  | 'LOCAL_STUB'
  | 'FILE_IMPORT'
  | 'MANUAL_ENTRY';

export type SourceHealthStatus =
  | 'HEALTHY'
  | 'DEGRADED'
  | 'STALE'
  | 'SUSPENDED_REVOKED'
  | 'NEVER_SYNCED';

export interface ConnectorHealth {
  sourceConfigId: string;
  connectionId: string;
  sourcePlatform: SourcePlatform;
  healthStatus: SourceHealthStatus;
  lastSuccessfulSyncAt?: string | null;
  lastFailedSyncAt?: string | null;
  lastErrorCode?: string | null;
  freshnessLagMinutes: number;
  freshnessSlaMinutes: number;
}

export interface ConfigureSourceRequest {
  connectionId: string;
  sourcePlatform: SourcePlatform;
  externalAccountId?: string;
  endpointUrl?: string;
  apiVersion?: string;
  freshnessSlaMinutes: number;
  lookbackRestatementDays: number;
}

export interface PerformanceSourceConfig {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  connectionId: string;
  sourcePlatform: SourcePlatform;
  externalAccountId?: string | null;
  endpointUrl?: string | null;
  apiVersion?: string | null;
  freshnessSlaMinutes: number;
  lookbackRestatementDays: number;
  healthStatus: SourceHealthStatus;
  active: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export type ConversionEventType =
  | 'LEAD'
  | 'ADD_TO_CART'
  | 'CHECKOUT'
  | 'PURCHASE'
  | 'REFUND'
  | 'CANCELLATION'
  | 'CORRECTION'
  | 'CUSTOM';

export interface ManualConversionRequest {
  connectionId: string;
  externalEventId?: string;
  eventType: ConversionEventType;
  orderId?: string;
  originalOrderId?: string;
  clickId?: string;
  amountMinor: number;
  currency: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  occurredAt: string;
}

export type ResultTier =
  | 'PLATFORM_ATTRIBUTED'
  | 'ANALYTICS_REPORTED'
  | 'FIRST_PARTY_OBSERVED'
  | 'ACTUAL_BUSINESS_OUTCOME';

export type MetricDomain =
  | 'REACH'
  | 'ENGAGEMENT'
  | 'CLICK'
  | 'VIDEO'
  | 'CONVERSION'
  | 'ADVERTISING'
  | 'BUSINESS_OUTCOME';

export type MetricUnit = 'COUNT' | 'RATIO' | 'CURRENCY_MINOR' | 'SECONDS' | 'RATE';

export interface MetricDefinition {
  id: string;
  code: string;
  displayName: string;
  domain: MetricDomain;
  unit: MetricUnit;
  additive: boolean;
  ratio: boolean;
  resultTierDefault: ResultTier;
  verified: boolean;
}

export type DataQualityStatus = 'VERIFIED' | 'ESTIMATED' | 'PARTIAL' | 'RESTATED' | 'QUARANTINED';

export interface PerformanceObservation {
  id: string;
  seriesId: string;
  metricCode: string;
  periodStart: string;
  periodEnd: string;
  revisionNo: number;
  current: boolean;
  valueNumeric: number;
  currencyCode: string;
  resultTier: ResultTier;
  attributionModel: string;
  attributionWindow: string;
  sourcePlatform: SourcePlatform;
  dataQualityStatus: DataQualityStatus;
  observedAt: string;
}

export type ReconciliationStatus = 'MATCHED' | 'WARNING' | 'DISCREPANCY_HIGH' | 'INSUFFICIENT_DATA';

export interface PerformanceReconciliationRun {
  id: string;
  metricCode: string;
  currencyCode: string;
  periodStart: string;
  periodEnd: string;
  primaryTier: ResultTier;
  secondaryTier: ResultTier;
  primaryTotal?: number | null;
  secondaryTotal?: number | null;
  discrepancyAbs?: number | null;
  discrepancyRatio?: number | null;
  status: ReconciliationStatus;
  warnings: string[];
  createdAt: string;
}

export interface ReconcileRequest {
  metricCode: string;
  currencyCode: string;
  periodStart: string;
  periodEnd: string;
  primaryTier: ResultTier;
  secondaryTier: ResultTier;
}

export interface CreativeFatigueSignal {
  id: string;
  mappingId?: string | null;
  externalCreativeId: string;
  sourcePlatform: SourcePlatform;
  fatigueStatus: 'NONE' | 'EMERGING' | 'CONFIRMED';
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  ctrDropRatio?: number | null;
  frequencyValue?: number | null;
  cpaIncreaseRatio?: number | null;
  impressionsAnalyzed: number;
  daysAnalyzed: number;
  detectedAt: string;
}

export interface VideoRetentionSnapshot {
  id: string;
  externalCreativeId: string;
  sourcePlatform: SourcePlatform;
  videoViews: number;
  p3sRate: number;
  p25Rate: number;
  p50Rate: number;
  p75Rate: number;
  p100Rate: number;
  avgWatchTimeSeconds: number;
  dropOffPointSeconds?: number | null;
  periodStart: string;
  periodEnd: string;
}

export type AnomalyClass = 'SPEND_SPIKE' | 'CONVERSION_DROP' | 'CTR_COLLAPSE' | 'TRACKING_OUTAGE';

export interface PerformanceAnomaly {
  id: string;
  anomalyClass: AnomalyClass;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  metricCode: string;
  currencyCode: string;
  resultTier: ResultTier;
  observedValue: number;
  baselineMedian: number;
  robustZScore: number;
  periodStart: string;
  periodEnd: string;
  acknowledged: boolean;
  acknowledgedBy?: string | null;
  acknowledgedAt?: string | null;
  detectedAt: string;
}

export interface SignalReliabilitySummary {
  signalClass: string;
  usableForCausalPerformanceClaim: boolean;
  sampleCount: number;
  guidance: string;
}

export type ExperimentType =
  | 'CREATIVE_VARIATION'
  | 'HOOK_VARIATION'
  | 'CTA_VARIATION'
  | 'FORMAT_EXPERIMENT'
  | 'AUDIENCE_EXPERIMENT';

export type ExperimentStatus =
  | 'DRAFT'
  | 'READY'
  | 'RUNNING'
  | 'PAUSED'
  | 'COMPLETED'
  | 'ANALYZED'
  | 'ARCHIVED'
  | 'CANCELLED';

export type ExperimentOutcome =
  | 'WINNER_DETECTED'
  | 'NO_PRACTICAL_DIFFERENCE'
  | 'INCONCLUSIVE_UNDERPOWERED'
  | 'INVALID_SRM'
  | 'INVALID_ATTRIBUTION_IMMATURE'
  | 'INVALID_CONDITION_MISMATCH';

export type StatisticalMethod =
  | 'WILSON_SCORE_CI'
  | 'TWO_PROPORTION_Z_TEST'
  | 'WELCH_T_TEST'
  | 'BAYESIAN_BETA_BINOMIAL_BOUNDED';

export interface PerformanceExperiment {
  id: string;
  title: string;
  hypothesis: string;
  experimentType: ExperimentType;
  status: ExperimentStatus;
  primaryMetricCode: string;
  currencyCode: string;
  resultTier: ResultTier;
  minSampleSizePerVariant: number;
  attributionMaturationHours: number;
  autoExecutionAllowed: boolean;
  startedAt?: string | null;
  endedAt?: string | null;
  createdAt: string;
}

export interface CreateExperimentRequest {
  title: string;
  hypothesis: string;
  experimentType: ExperimentType;
  primaryMetricCode: string;
  currencyCode?: string;
  resultTier?: ResultTier;
  minSampleSizePerVariant?: number;
  attributionMaturationHours?: number;
}

export interface AddVariantRequest {
  name: string;
  control: boolean;
  trafficAllocationRatio: number;
  creativeItemId?: string;
  mappingId?: string;
  impressions: number;
  clicks: number;
  conversions: number;
  spendMinor: number;
  revenueMinor: number;
}

export interface ExperimentVariant {
  id: string;
  experimentId: string;
  name: string;
  control: boolean;
  trafficAllocationRatio: number;
  impressions: number;
  clicks: number;
  conversions: number;
  spendMinor: number;
  revenueMinor: number;
}

export interface ExperimentEvaluation {
  id: string;
  experimentId: string;
  methodUsed: StatisticalMethod;
  outcome: ExperimentOutcome;
  winningVariantId?: string | null;
  alpha: number;
  confidenceLevel?: number | null;
  pValue?: number | null;
  effectSize?: number | null;
  effectSizeCiLower?: number | null;
  effectSizeCiUpper?: number | null;
  designStatisticalPower?: number | null;
  posteriorProbability?: number | null;
  srmPValue?: number | null;
  srmDetected: boolean;
  attributionMature: boolean;
  warnings: string[];
  evaluatedAt: string;
}

export type RecommendationStatus =
  | 'PROPOSED'
  | 'ACCEPTED'
  | 'MANUALLY_EXECUTED'
  | 'DISMISSED'
  | 'EXPIRED'
  | 'SUPERSEDED';

export type RecommendationCategory =
  | 'CREATIVE_REFRESH'
  | 'HOOK_OPTIMIZATION'
  | 'BUDGET_ALLOCATION_REVIEW'
  | 'TRACKING_DIAGNOSTIC';

export type RecommendationActionLevel = 'INSIGHT' | 'RECOMMENDATION';

export type EvidenceClassification =
  | 'OBSERVATIONAL_CORRELATION'
  | 'EXPERIMENT_CONFIRMED'
  | 'FATIGUE_SIGNAL'
  | 'ANOMALY_SIGNAL'
  | 'PREFERENCE_FEEDBACK_ONLY';

export interface PerformanceRecommendation {
  id: string;
  category: RecommendationCategory;
  actionLevel: RecommendationActionLevel;
  autoExecutionAllowed: boolean;
  status: RecommendationStatus;
  evidenceClassification: EvidenceClassification;
  title: string;
  summary: string;
  rationale?: string | null;
  confidenceScore?: number | null;
  acceptedAt?: string | null;
  manualExecutionRecordedAt?: string | null;
  manualExecutionNotes?: string | null;
  dismissalReason?: string | null;
  createdAt: string;
}

export type PerformanceReportType =
  | 'DAILY_SUMMARY'
  | 'WEEKLY_SUMMARY'
  | 'CAMPAIGN_BREAKDOWN'
  | 'CREATIVE_LEADERBOARD'
  | 'CHANNEL_COMPARISON'
  | 'EXPERIMENT_READOUT'
  | 'RECONCILIATION_AUDIT'
  | 'EXECUTIVE_DIGEST';

export interface PerformanceReportSnapshot {
  id: string;
  reportType: PerformanceReportType;
  title: string;
  periodStart?: string | null;
  periodEnd?: string | null;
  currencyCode?: string | null;
  resultTier?: ResultTier | null;
  payload: Record<string, unknown>;
  zeroPiiVerified: boolean;
  redactedAt?: string | null;
  redactionReason?: string | null;
  legalHoldUntil?: string | null;
  createdAt: string;
}

export interface GeneratePerformanceReportRequest {
  reportType: PerformanceReportType;
  title: string;
  periodStart?: string;
  periodEnd?: string;
  currencyCode?: string;
  resultTier?: ResultTier;
}

export interface PerformanceAlert {
  id: string;
  ruleId?: string | null;
  severity: string;
  title: string;
  body: string;
  acknowledged: boolean;
  acknowledgedAt?: string | null;
  createdAt: string;
}

export interface CreateAlertRuleRequest {
  name: string;
  metricCode: string;
  thresholdOperator: string;
  thresholdValue: number;
  severity: string;
}

export interface EnqueueJobResult {
  jobId: string;
  status: string;
  deduplicated?: boolean;
}

export interface PerformanceAlertRule {
  id: string;
  name: string;
  metricCode: string;
  thresholdOperator: string;
  thresholdValue: number;
  severity: string;
  active: boolean;
}
