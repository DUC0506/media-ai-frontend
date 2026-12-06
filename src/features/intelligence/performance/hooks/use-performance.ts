import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { performanceService } from '../services/performance.service';
import type {
  AddVariantRequest,
  ConfigureSourceRequest,
  CreateAlertRuleRequest,
  CreateExperimentRequest,
  ExperimentStatus,
  GeneratePerformanceReportRequest,
  ManualConversionRequest,
  ReconcileRequest,
  StatisticalMethod,
} from '../types/performance.types';

export function useSourcesHealth(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.sourcesHealth(scope.brandId),
    queryFn: () => performanceService.listSourcesHealth(scope),
  });
}

export function useConfigureSource(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ConfigureSourceRequest) =>
      performanceService.configureSource(scope, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.sourcesHealth(scope.brandId) });
    },
  });
}

export function useTriggerSourceSync(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (connectionId: string) => performanceService.triggerSourceSync(scope, connectionId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.sourcesHealth(scope.brandId) });
    },
  });
}

export function useRecordManualConversion(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ManualConversionRequest) =>
      performanceService.recordManualConversion(scope, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.observations(scope.brandId) });
    },
  });
}

export function useMetricDefinitions(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.metricDefinitions(scope.brandId),
    queryFn: () => performanceService.listMetricDefinitions(scope),
  });
}

export function useObservations(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.observations(scope.brandId),
    queryFn: () => performanceService.listObservations(scope),
  });
}

export function useReconciliations(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.reconciliations(scope.brandId),
    queryFn: () => performanceService.listReconciliations(scope),
  });
}

export function useRunReconciliation(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ReconcileRequest) => performanceService.runReconciliation(scope, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.reconciliations(scope.brandId) });
    },
  });
}

export function useFatigueSignals(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.fatigue(scope.brandId),
    queryFn: () => performanceService.listFatigueSignals(scope),
  });
}

export function useVideoRetention(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.videoRetention(scope.brandId),
    queryFn: () => performanceService.listVideoRetention(scope),
  });
}

export function useAnomalies(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.anomalies(scope.brandId),
    queryFn: () => performanceService.listAnomalies(scope),
  });
}

export function useAcknowledgeAnomaly(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (anomalyId: string) => performanceService.acknowledgeAnomaly(scope, anomalyId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.anomalies(scope.brandId) });
    },
  });
}

export function useSignalsReliability(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.signalsReliability(scope.brandId),
    queryFn: () => performanceService.listSignalsReliability(scope),
  });
}

export function useExperiments(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.experiments(scope.brandId),
    queryFn: () => performanceService.listExperiments(scope),
  });
}

export function useCreateExperiment(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateExperimentRequest) =>
      performanceService.createExperiment(scope, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.experiments(scope.brandId) });
    },
  });
}

export function useAddVariant(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ experimentId, payload }: { experimentId: string; payload: AddVariantRequest }) =>
      performanceService.addVariant(scope, experimentId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.experiments(scope.brandId) });
    },
  });
}

export function useTransitionExperiment(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      experimentId,
      targetStatus,
    }: {
      experimentId: string;
      targetStatus: ExperimentStatus;
    }) => performanceService.transitionExperiment(scope, experimentId, targetStatus),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.experiments(scope.brandId) });
    },
  });
}

export function useEvaluateExperiment(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      experimentId,
      method,
    }: {
      experimentId: string;
      method?: StatisticalMethod;
    }) =>
      performanceService.evaluateExperiment(scope, experimentId, {
        method: method ?? 'TWO_PROPORTION_Z_TEST',
        unitIndependent: true,
        conditionComparable: true,
      }),
    onSuccess: (_, vars) => {
      void qc.invalidateQueries({
        queryKey: queryKeys.performance.experimentEvaluations(scope.brandId, vars.experimentId),
      });
    },
  });
}

export function useExperimentEvaluations(scope: BrandScope, experimentId: string | null) {
  return useQuery({
    queryKey: queryKeys.performance.experimentEvaluations(scope.brandId, experimentId ?? 'none'),
    queryFn: () => performanceService.listExperimentEvaluations(scope, experimentId!),
    enabled: Boolean(experimentId),
  });
}

export function useRecommendations(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.recommendations(scope.brandId),
    queryFn: () => performanceService.listRecommendations(scope),
  });
}

export function useGenerateRecommendations(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (campaignLabel?: string) =>
      performanceService.generateRecommendations(scope, campaignLabel),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.recommendations(scope.brandId) });
    },
  });
}

export function useAcceptRecommendation(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (recommendationId: string) =>
      performanceService.acceptRecommendation(scope, recommendationId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.recommendations(scope.brandId) });
    },
  });
}

export function useRecordManualExecution(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ recommendationId, notes }: { recommendationId: string; notes?: string }) =>
      performanceService.recordManualExecution(scope, recommendationId, notes),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.recommendations(scope.brandId) });
    },
  });
}

export function useDismissRecommendation(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ recommendationId, reason }: { recommendationId: string; reason?: string }) =>
      performanceService.dismissRecommendation(scope, recommendationId, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.recommendations(scope.brandId) });
    },
  });
}

export function usePerformanceReports(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.reports(scope.brandId),
    queryFn: () => performanceService.listReports(scope),
  });
}

export function useGeneratePerformanceReport(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: GeneratePerformanceReportRequest) =>
      performanceService.generateReport(scope, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.reports(scope.brandId) });
    },
  });
}

export function useRedactPerformanceReport(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ snapshotId, reason }: { snapshotId: string; reason: string }) =>
      performanceService.redactReport(scope, snapshotId, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.reports(scope.brandId) });
    },
  });
}

export function useAlerts(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.performance.alerts(scope.brandId),
    queryFn: () => performanceService.listAlerts(scope),
  });
}

export function useAcknowledgeAlert(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (alertId: string) => performanceService.acknowledgeAlert(scope, alertId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.alerts(scope.brandId) });
    },
  });
}

export function useCreateAlertRule(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAlertRuleRequest) =>
      performanceService.createAlertRule(scope, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.performance.alerts(scope.brandId) });
    },
  });
}
