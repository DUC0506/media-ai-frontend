'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { videoStudioService } from '../services/video-studio.service';
import type {
  CreateStoryboardRequest,
  RegisterAudioTrackRequest,
  RenderStoryboardRequest,
  UpdateScenesRequest,
  VideoEstimateRequest,
} from '../types/video-studio.types';

export function useVideoCapabilities(orgId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.videoStudio.capabilities(orgId ?? 'none'),
    queryFn: () => videoStudioService.getCapabilities(orgId!),
    enabled: Boolean(orgId && enabled),
    retry: false,
  });
}

export function useEstimateVideoCost(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (params: { campaignId: string; payload: VideoEstimateRequest }) =>
      videoStudioService.estimateCost(scope!, params.campaignId, params.payload),
  });
}

export function useCreateStoryboard(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (params: { campaignId: string; payload: CreateStoryboardRequest }) =>
      videoStudioService.createStoryboard(scope!, params.campaignId, params.payload),
  });
}

export function useUpdateStoryboardScenes(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (params: { storyboardId: string; payload: UpdateScenesRequest }) =>
      videoStudioService.updateScenes(scope!, params.storyboardId, params.payload),
  });
}

export function useLaunchVoiceover(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (params: { storyboardId: string; confirmPaidExecution: boolean }) =>
      videoStudioService.launchVoiceover(scope!, params.storyboardId, params.confirmPaidExecution),
  });
}

export function useLaunchRender(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (params: { storyboardId: string; payload: RenderStoryboardRequest }) =>
      videoStudioService.launchRender(scope!, params.storyboardId, params.payload),
  });
}

export function useAudioTracks(orgId: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.audioLibrary.tracks(orgId ?? 'none'),
    queryFn: () => videoStudioService.listAudioTracks(orgId!),
    enabled: Boolean(orgId && enabled),
  });
}

export function useRegisterAudioTrack(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RegisterAudioTrackRequest) =>
      videoStudioService.registerAudioTrack(orgId!, payload),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.audioLibrary.tracks(orgId) });
      }
    },
  });
}
