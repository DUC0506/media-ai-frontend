export type ReconcileAction = 'CONFIRM_PUBLISHED' | 'CONFIRM_ABSENT_AND_RETRY' | 'ABORT';

export interface PublishScheduleView {
  id: string;
  creativeItemId: string;
  revisionNo: number;
  channel: string;
  status: string;
  checkpointStage: string;
  payloadSha256: string | null;
  scheduledAt: string | null;
  externalPostId: string | null;
  externalPostUrl: string | null;
  lastErrorCode: string | null;
}

export interface CreatePublishSchedulePayload {
  creativeItemId: string;
  revisionNo: number;
  channel: string;
  integrationConnectionId: string;
  scheduledAt?: string | null;
  timezone?: string;
}

export interface ReconcileSchedulePayload {
  action: ReconcileAction;
  externalPostId?: string;
  externalPostUrl?: string;
}
