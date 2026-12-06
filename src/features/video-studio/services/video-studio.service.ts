import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient, withIdempotencyKey } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type {
  CreateStoryboardRequest,
  LicensedAudioTrack,
  RegisterAudioTrackRequest,
  RenderStoryboardRequest,
  UpdateScenesRequest,
  VideoCostEstimateView,
  VideoEstimateRequest,
  VideoLaunchResult,
  VideoProviderCapabilities,
  VideoStoryboard,
  VideoStoryboardWithScenes,
} from '../types/video-studio.types';

export const videoStudioService = {
  async getCapabilities(orgId: string): Promise<VideoProviderCapabilities> {
    const res = await apiClient.get<VideoProviderCapabilities>(
      API_ENDPOINTS.VIDEO_STUDIO.CAPABILITIES(orgId)
    );
    return res.data;
  },

  async estimateCost(
    scope: BrandScope,
    campaignId: string,
    payload: VideoEstimateRequest
  ): Promise<VideoCostEstimateView> {
    const res = await apiClient.post<VideoCostEstimateView>(
      API_ENDPOINTS.VIDEO_STUDIO.ESTIMATE_COST(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      payload
    );
    return res.data;
  },

  async createStoryboard(
    scope: BrandScope,
    campaignId: string,
    payload: CreateStoryboardRequest
  ): Promise<VideoStoryboard> {
    const res = await apiClient.post<VideoStoryboard>(
      API_ENDPOINTS.VIDEO_STUDIO.STORYBOARDS(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      payload
    );
    return res.data;
  },

  async updateScenes(
    scope: BrandScope,
    storyboardId: string,
    payload: UpdateScenesRequest
  ): Promise<VideoStoryboardWithScenes> {
    const res = await apiClient.put<VideoStoryboardWithScenes>(
      API_ENDPOINTS.VIDEO_STUDIO.SCENES(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        storyboardId
      ),
      payload
    );
    return res.data;
  },

  async launchVoiceover(
    scope: BrandScope,
    storyboardId: string,
    confirmPaidExecution: boolean
  ): Promise<VideoLaunchResult> {
    const res = await apiClient.post<VideoLaunchResult>(
      API_ENDPOINTS.VIDEO_STUDIO.VOICEOVER(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        storyboardId
      ),
      { confirmPaidExecution },
      withIdempotencyKey()
    );
    return res.data;
  },

  async launchRender(
    scope: BrandScope,
    storyboardId: string,
    payload: RenderStoryboardRequest
  ): Promise<VideoLaunchResult> {
    const res = await apiClient.post<VideoLaunchResult>(
      API_ENDPOINTS.VIDEO_STUDIO.RENDER(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        storyboardId
      ),
      payload,
      withIdempotencyKey()
    );
    return res.data;
  },

  async listAudioTracks(orgId: string): Promise<LicensedAudioTrack[]> {
    const res = await apiClient.get<LicensedAudioTrack[]>(
      API_ENDPOINTS.AUDIO_LIBRARY.TRACKS(orgId)
    );
    return res.data;
  },

  async registerAudioTrack(
    orgId: string,
    payload: RegisterAudioTrackRequest
  ): Promise<LicensedAudioTrack> {
    const res = await apiClient.post<LicensedAudioTrack>(
      API_ENDPOINTS.AUDIO_LIBRARY.TRACKS(orgId),
      payload
    );
    return res.data;
  },
};
