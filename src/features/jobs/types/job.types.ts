export type JobStatus =
  | 'QUEUED'
  | 'CLAIMED'
  | 'RUNNING'
  | 'SUCCEEDED'
  | 'RETRY_SCHEDULED'
  | 'TIMED_OUT'
  | 'CANCELLED'
  | 'DEAD_LETTERED';

export const IN_FLIGHT_JOB_STATUSES: ReadonlySet<string> = new Set([
  'QUEUED',
  'CLAIMED',
  'RUNNING',
  'RETRY_SCHEDULED',
]);

export interface JobSummaryView {
  id: string;
  organizationId: string;
  workspaceId: string | null;
  brandId: string | null;
  jobType: string;
  status: JobStatus | string;
  priority: number;
  idempotencyKey: string | null;
  attemptCount: number;
  maxAttempts: number;
  timeoutSeconds: number;
  reservedCredits: number;
  actualCredits: number | null;
  nextRunAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  lastErrorCode: string | null;
  lastErrorMessage: string | null;
  traceId: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobAttempt {
  id: string;
  organizationId: string;
  jobId: string;
  attemptNo: number;
  workerId: string | null;
  status: string;
  errorCode: string | null;
  errorMessage: string | null;
  durationMs: number | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobDetailView {
  summary: JobSummaryView;
  payload: Record<string, unknown> | null;
  result: Record<string, unknown> | null;
  attempts: JobAttempt[];
}

export interface JobDeadLetter {
  id: string;
  organizationId: string;
  jobId: string;
  jobType: string;
  finalErrorCode: string | null;
  finalErrorMessage: string | null;
  payload: Record<string, unknown> | null;
  deadLetteredAt: string;
  requeuedAt: string | null;
  requeuedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobListFilters {
  status?: JobStatus | '';
  jobType?: string;
  page?: number;
  size?: number;
}
