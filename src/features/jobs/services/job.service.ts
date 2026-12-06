import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  JobDeadLetter,
  JobDetailView,
  JobListFilters,
  JobSummaryView,
} from '../types/job.types';

export const jobService = {
  async listJobs(
    orgId: string,
    filters: JobListFilters = {}
  ): Promise<PageResponse<JobSummaryView>> {
    const res = await apiClient.get<PageResponse<JobSummaryView>>(API_ENDPOINTS.JOBS.LIST(orgId), {
      params: {
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.jobType?.trim() ? { jobType: filters.jobType.trim() } : {}),
        page: filters.page ?? 0,
        size: filters.size ?? 20,
      },
    });
    return res.data;
  },

  async getJobDetail(orgId: string, jobId: string): Promise<JobDetailView> {
    const res = await apiClient.get<JobDetailView>(API_ENDPOINTS.JOBS.BY_ID(orgId, jobId));
    return res.data;
  },

  async cancelJob(orgId: string, jobId: string): Promise<JobSummaryView> {
    const res = await apiClient.post<JobSummaryView>(API_ENDPOINTS.JOBS.CANCEL(orgId, jobId));
    return res.data;
  },

  async listDeadLetters(
    orgId: string,
    page = 0,
    size = 20
  ): Promise<PageResponse<JobDeadLetter>> {
    const res = await apiClient.get<PageResponse<JobDeadLetter>>(
      API_ENDPOINTS.JOBS.DEAD_LETTERS(orgId),
      { params: { page, size } }
    );
    return res.data;
  },

  async requeueJob(orgId: string, jobId: string): Promise<JobSummaryView> {
    const res = await apiClient.post<JobSummaryView>(API_ENDPOINTS.JOBS.REQUEUE(orgId, jobId));
    return res.data;
  },
};
