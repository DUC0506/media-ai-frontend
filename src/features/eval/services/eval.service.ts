import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  AddCaseRequest,
  CreateSuiteRequest,
  EvalCase,
  EvalRun,
  EvalRunComparisonView,
  EvalRunDetailView,
  EvalSuite,
  RunSuiteRequest,
  SuiteDetailView,
} from '../types/eval.types';

export const evalService = {
  async listSuites(orgId: string): Promise<EvalSuite[]> {
    const res = await apiClient.get<EvalSuite[]>(API_ENDPOINTS.EVAL.SUITES(orgId));
    return res.data;
  },

  async createSuite(orgId: string, payload: CreateSuiteRequest): Promise<EvalSuite> {
    const res = await apiClient.post<EvalSuite>(API_ENDPOINTS.EVAL.SUITES(orgId), payload);
    return res.data;
  },

  async getSuite(orgId: string, suiteId: string): Promise<SuiteDetailView> {
    const res = await apiClient.get<SuiteDetailView>(
      API_ENDPOINTS.EVAL.SUITE_BY_ID(orgId, suiteId)
    );
    return res.data;
  },

  async addCase(orgId: string, suiteId: string, payload: AddCaseRequest): Promise<EvalCase> {
    const res = await apiClient.post<EvalCase>(
      API_ENDPOINTS.EVAL.SUITE_CASES(orgId, suiteId),
      payload
    );
    return res.data;
  },

  async runSuite(
    orgId: string,
    suiteId: string,
    payload: RunSuiteRequest
  ): Promise<EvalRunDetailView> {
    const res = await apiClient.post<EvalRunDetailView>(
      API_ENDPOINTS.EVAL.SUITE_RUNS(orgId, suiteId),
      payload
    );
    return res.data;
  },

  async listRuns(orgId: string, suiteId: string, page = 0, size = 20): Promise<PageResponse<EvalRun>> {
    const res = await apiClient.get<PageResponse<EvalRun>>(
      API_ENDPOINTS.EVAL.SUITE_RUNS(orgId, suiteId),
      { params: { page, size } }
    );
    return res.data;
  },

  async compareRuns(
    orgId: string,
    baselineRunId: string,
    candidateRunId: string
  ): Promise<EvalRunComparisonView> {
    const res = await apiClient.get<EvalRunComparisonView>(
      API_ENDPOINTS.EVAL.COMPARE_RUNS(orgId),
      { params: { baselineRunId, candidateRunId } }
    );
    return res.data;
  },
};
