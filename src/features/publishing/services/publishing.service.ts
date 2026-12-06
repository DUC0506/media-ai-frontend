import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient, withIdempotencyKey } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type {
  CreatePublishSchedulePayload,
  PublishScheduleView,
  ReconcileSchedulePayload,
} from '../types/publishing.types';

export const publishingService = {
  async getCalendar(
    scope: BrandScope,
    fromIso: string,
    toIso: string
  ): Promise<PublishScheduleView[]> {
    const res = await apiClient.get<PublishScheduleView[]>(
      API_ENDPOINTS.PUBLISHING.CALENDAR(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { from: fromIso, to: toIso } }
    );
    return res.data;
  },

  async schedulePublish(
    scope: BrandScope,
    payload: CreatePublishSchedulePayload
  ): Promise<PublishScheduleView> {
    const res = await apiClient.post<PublishScheduleView>(
      API_ENDPOINTS.PUBLISHING.SCHEDULES(scope.orgId, scope.workspaceId, scope.brandId),
      payload,
      withIdempotencyKey()
    );
    return res.data;
  },

  async reconcileSchedule(
    scope: BrandScope,
    scheduleId: string,
    payload: ReconcileSchedulePayload
  ): Promise<PublishScheduleView> {
    const res = await apiClient.post<PublishScheduleView>(
      API_ENDPOINTS.PUBLISHING.RECONCILE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        scheduleId
      ),
      payload
    );
    return res.data;
  },

  async cancelSchedule(scope: BrandScope, scheduleId: string): Promise<PublishScheduleView> {
    const res = await apiClient.post<PublishScheduleView>(
      API_ENDPOINTS.PUBLISHING.CANCEL(scope.orgId, scope.workspaceId, scope.brandId, scheduleId)
    );
    return res.data;
  },
};
