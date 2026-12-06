import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient, withIdempotencyKey } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  AddVariantRequest,
  ConfigureSourceRequest,
  ConnectorHealth,
  CreateAlertRuleRequest,
  CreateExperimentRequest,
  CreativeFatigueSignal,
  EnqueueJobResult,
  ExperimentEvaluation,
  ExperimentStatus,
  ExperimentVariant,
  GeneratePerformanceReportRequest,
  ManualConversionRequest,
  MetricDefinition,
  PerformanceAlert,
  PerformanceAlertRule,
  PerformanceAnomaly,
  PerformanceExperiment,
  PerformanceObservation,
  PerformanceRecommendation,
  PerformanceReconciliationRun,
  PerformanceReportSnapshot,
  PerformanceSourceConfig,
  ReconcileRequest,
  SignalReliabilitySummary,
  StatisticalMethod,
  VideoRetentionSnapshot,
} from '../types/performance.types';

export const performanceService = {
  async listSourcesHealth(scope: BrandScope, page = 0, size = 20): Promise<PageResponse<ConnectorHealth>> {
    const res = await apiClient.get<PageResponse<ConnectorHealth>>(
      API_ENDPOINTS.PERFORMANCE.SOURCES_HEALTH(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async configureSource(
    scope: BrandScope,
    payload: ConfigureSourceRequest
  ): Promise<PerformanceSourceConfig> {
    const res = await apiClient.put<PerformanceSourceConfig>(
      API_ENDPOINTS.PERFORMANCE.SOURCES(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async triggerSourceSync(scope: BrandScope, connectionId: string): Promise<EnqueueJobResult> {
    const res = await apiClient.post<EnqueueJobResult>(
      API_ENDPOINTS.PERFORMANCE.SOURCE_SYNC(scope.orgId, scope.workspaceId, scope.brandId, connectionId),
      {},
      withIdempotencyKey()
    );
    return res.data;
  },

  async recordManualConversion(scope: BrandScope, payload: ManualConversionRequest): Promise<unknown> {
    const res = await apiClient.post(
      API_ENDPOINTS.PERFORMANCE.MANUAL_ENTRIES(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async listMetricDefinitions(scope: BrandScope): Promise<MetricDefinition[]> {
    const res = await apiClient.get<MetricDefinition[]>(
      API_ENDPOINTS.PERFORMANCE.METRIC_DEFINITIONS(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async listObservations(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<PerformanceObservation>> {
    const res = await apiClient.get<PageResponse<PerformanceObservation>>(
      API_ENDPOINTS.PERFORMANCE.OBSERVATIONS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async listReconciliations(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<PerformanceReconciliationRun>> {
    const res = await apiClient.get<PageResponse<PerformanceReconciliationRun>>(
      API_ENDPOINTS.PERFORMANCE.RECONCILIATIONS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async runReconciliation(
    scope: BrandScope,
    payload: ReconcileRequest
  ): Promise<PerformanceReconciliationRun> {
    const res = await apiClient.post<PerformanceReconciliationRun>(
      API_ENDPOINTS.PERFORMANCE.RECONCILE(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async listFatigueSignals(scope: BrandScope): Promise<CreativeFatigueSignal[]> {
    const res = await apiClient.get<CreativeFatigueSignal[]>(
      API_ENDPOINTS.PERFORMANCE.FATIGUE(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async listVideoRetention(scope: BrandScope): Promise<VideoRetentionSnapshot[]> {
    const res = await apiClient.get<VideoRetentionSnapshot[]>(
      API_ENDPOINTS.PERFORMANCE.VIDEO_RETENTION(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async listAnomalies(scope: BrandScope, page = 0, size = 20): Promise<PageResponse<PerformanceAnomaly>> {
    const res = await apiClient.get<PageResponse<PerformanceAnomaly>>(
      API_ENDPOINTS.PERFORMANCE.ANOMALIES(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async acknowledgeAnomaly(scope: BrandScope, anomalyId: string): Promise<PerformanceAnomaly> {
    const res = await apiClient.post<PerformanceAnomaly>(
      API_ENDPOINTS.PERFORMANCE.ANOMALY_ACK(scope.orgId, scope.workspaceId, scope.brandId, anomalyId)
    );
    return res.data;
  },

  async listSignalsReliability(scope: BrandScope): Promise<SignalReliabilitySummary[]> {
    const res = await apiClient.get<SignalReliabilitySummary[]>(
      API_ENDPOINTS.PERFORMANCE.SIGNALS_RELIABILITY(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async listExperiments(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<PerformanceExperiment>> {
    const res = await apiClient.get<PageResponse<PerformanceExperiment>>(
      API_ENDPOINTS.PERFORMANCE.EXPERIMENTS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async createExperiment(
    scope: BrandScope,
    payload: CreateExperimentRequest
  ): Promise<PerformanceExperiment> {
    const res = await apiClient.post<PerformanceExperiment>(
      API_ENDPOINTS.PERFORMANCE.EXPERIMENTS(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async addVariant(
    scope: BrandScope,
    experimentId: string,
    payload: AddVariantRequest
  ): Promise<ExperimentVariant> {
    const res = await apiClient.post<ExperimentVariant>(
      API_ENDPOINTS.PERFORMANCE.EXPERIMENT_VARIANTS(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        experimentId
      ),
      payload
    );
    return res.data;
  },

  async transitionExperiment(
    scope: BrandScope,
    experimentId: string,
    targetStatus: ExperimentStatus
  ): Promise<PerformanceExperiment> {
    const res = await apiClient.post<PerformanceExperiment>(
      API_ENDPOINTS.PERFORMANCE.EXPERIMENT_TRANSITION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        experimentId
      ),
      { targetStatus }
    );
    return res.data;
  },

  async evaluateExperiment(
    scope: BrandScope,
    experimentId: string,
    payload?: {
      method?: StatisticalMethod;
      unitIndependent?: boolean;
      conditionComparable?: boolean;
    }
  ): Promise<ExperimentEvaluation> {
    const res = await apiClient.post<ExperimentEvaluation>(
      API_ENDPOINTS.PERFORMANCE.EXPERIMENT_EVALUATE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        experimentId
      ),
      payload ?? { method: 'TWO_PROPORTION_Z_TEST', unitIndependent: true, conditionComparable: true }
    );
    return res.data;
  },

  async listExperimentEvaluations(
    scope: BrandScope,
    experimentId: string
  ): Promise<ExperimentEvaluation[]> {
    const res = await apiClient.get<ExperimentEvaluation[]>(
      API_ENDPOINTS.PERFORMANCE.EXPERIMENT_EVALUATIONS(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        experimentId
      )
    );
    return res.data;
  },

  async listRecommendations(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<PerformanceRecommendation>> {
    const res = await apiClient.get<PageResponse<PerformanceRecommendation>>(
      API_ENDPOINTS.PERFORMANCE.RECOMMENDATIONS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async generateRecommendations(
    scope: BrandScope,
    campaignLabel?: string
  ): Promise<EnqueueJobResult> {
    const res = await apiClient.post<EnqueueJobResult>(
      API_ENDPOINTS.PERFORMANCE.RECOMMENDATIONS_GENERATE(scope.orgId, scope.workspaceId, scope.brandId),
      campaignLabel ? { campaignLabel } : {},
      withIdempotencyKey()
    );
    return res.data;
  },

  async acceptRecommendation(
    scope: BrandScope,
    recommendationId: string
  ): Promise<PerformanceRecommendation> {
    const res = await apiClient.post<PerformanceRecommendation>(
      API_ENDPOINTS.PERFORMANCE.RECOMMENDATION_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        recommendationId,
        'accept'
      )
    );
    return res.data;
  },

  async recordManualExecution(
    scope: BrandScope,
    recommendationId: string,
    notes?: string
  ): Promise<PerformanceRecommendation> {
    const res = await apiClient.post<PerformanceRecommendation>(
      API_ENDPOINTS.PERFORMANCE.RECOMMENDATION_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        recommendationId,
        'manual-execution'
      ),
      notes ? { notes } : {}
    );
    return res.data;
  },

  async dismissRecommendation(
    scope: BrandScope,
    recommendationId: string,
    reason?: string
  ): Promise<PerformanceRecommendation> {
    const res = await apiClient.post<PerformanceRecommendation>(
      API_ENDPOINTS.PERFORMANCE.RECOMMENDATION_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        recommendationId,
        'dismiss'
      ),
      reason ? { reason } : {}
    );
    return res.data;
  },

  async listReports(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<PerformanceReportSnapshot>> {
    const res = await apiClient.get<PageResponse<PerformanceReportSnapshot>>(
      API_ENDPOINTS.PERFORMANCE.REPORTS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async generateReport(
    scope: BrandScope,
    payload: GeneratePerformanceReportRequest
  ): Promise<PerformanceReportSnapshot> {
    const res = await apiClient.post<PerformanceReportSnapshot>(
      API_ENDPOINTS.PERFORMANCE.REPORTS_GENERATE(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async redactReport(
    scope: BrandScope,
    snapshotId: string,
    reason: string
  ): Promise<PerformanceReportSnapshot> {
    const res = await apiClient.post<PerformanceReportSnapshot>(
      API_ENDPOINTS.PERFORMANCE.REPORT_REDACT(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        snapshotId
      ),
      { reason }
    );
    return res.data;
  },

  async listAlerts(scope: BrandScope, page = 0, size = 20): Promise<PageResponse<PerformanceAlert>> {
    const res = await apiClient.get<PageResponse<PerformanceAlert>>(
      API_ENDPOINTS.PERFORMANCE.ALERTS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async acknowledgeAlert(scope: BrandScope, alertId: string): Promise<PerformanceAlert> {
    const res = await apiClient.post<PerformanceAlert>(
      API_ENDPOINTS.PERFORMANCE.ALERT_ACK(scope.orgId, scope.workspaceId, scope.brandId, alertId)
    );
    return res.data;
  },

  async createAlertRule(
    scope: BrandScope,
    payload: CreateAlertRuleRequest
  ): Promise<PerformanceAlertRule> {
    const res = await apiClient.post<PerformanceAlertRule>(
      API_ENDPOINTS.PERFORMANCE.ALERT_RULES(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },
};
