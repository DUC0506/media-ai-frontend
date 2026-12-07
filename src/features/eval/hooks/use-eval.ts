import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { evalService } from '../services/eval.service';
import type { AddCaseRequest, CreateSuiteRequest, RunSuiteRequest } from '../types/eval.types';

export function useEvalSuites(orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.eval.suites(orgId ?? 'none'),
    queryFn: () => evalService.listSuites(orgId!),
    enabled: Boolean(orgId),
  });
}

export function useEvalSuiteDetail(orgId: string | null, suiteId: string | null) {
  return useQuery({
    queryKey: queryKeys.eval.suiteDetail(orgId ?? 'none', suiteId ?? 'none'),
    queryFn: () => evalService.getSuite(orgId!, suiteId!),
    enabled: Boolean(orgId && suiteId),
  });
}

export function useEvalRuns(orgId: string | null, suiteId: string | null) {
  return useQuery({
    queryKey: queryKeys.eval.runs(orgId ?? 'none', suiteId ?? 'none'),
    queryFn: () => evalService.listRuns(orgId!, suiteId!),
    enabled: Boolean(orgId && suiteId),
  });
}

export function useCreateEvalSuite(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSuiteRequest) => evalService.createSuite(orgId!, payload),
    onSuccess: () => {
      if (!orgId) return;
      void qc.invalidateQueries({ queryKey: queryKeys.eval.suites(orgId) });
    },
  });
}

export function useAddEvalCase(orgId: string | null, suiteId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AddCaseRequest) => evalService.addCase(orgId!, suiteId!, payload),
    onSuccess: () => {
      if (!orgId || !suiteId) return;
      void qc.invalidateQueries({ queryKey: queryKeys.eval.suiteDetail(orgId, suiteId) });
    },
  });
}

export function useRunEvalSuite(orgId: string | null, suiteId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RunSuiteRequest) => evalService.runSuite(orgId!, suiteId!, payload),
    onSuccess: () => {
      if (!orgId || !suiteId) return;
      void qc.invalidateQueries({ queryKey: queryKeys.eval.runs(orgId, suiteId) });
    },
  });
}

export function useCompareEvalRuns(orgId: string | null) {
  return useMutation({
    mutationFn: ({
      baselineRunId,
      candidateRunId,
    }: {
      baselineRunId: string;
      candidateRunId: string;
    }) => evalService.compareRuns(orgId!, baselineRunId, candidateRunId),
  });
}
