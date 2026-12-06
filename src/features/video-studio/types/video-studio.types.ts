export type VideoMode = 'SCRIPT_TO_VIDEO' | 'IMAGE_TO_VIDEO';

export interface VideoProviderCapabilities {
  providerCode: string;
  supportsScriptToVideo: boolean;
  supportsImageToVideo: boolean;
  supportsSceneAssembly: boolean;
  supportsTrimming: boolean;
  supportsVoiceoverMuxing: boolean;
  supportsAudioTrackMixing: boolean;
  supportsSubtitleBurnIn: boolean;
  supportsSubtitleSidecarSrtVtt: boolean;
  supportedAspectRatios: string[];
  supportedExportFormats: string[];
  providerMaxDurationSeconds: number;
}

export interface VideoCostEstimateView {
  estimatedCredits: number;
  estimatedCostMicroUsd: number;
  campaignWithinCap: boolean;
  organizationCreditLimit: number;
}

export interface VideoStoryboard {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  campaignId: string;
  creativeItemId: string;
  mode: string;
  aspectRatio: string;
  targetDurationSeconds: number;
  voiceoverScript: string | null;
  voiceoverAssetId: string | null;
  subtitleTracks: Record<string, unknown>[];
  licensedAudioTrackId: string | null;
  renderStatus: string;
  idempotencyKey: string | null;
  lockVersion: number;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VideoScene {
  id: string;
  storyboardId: string;
  sceneOrder: number;
  durationSeconds: number;
  trimStartMs: number | null;
  trimEndMs: number | null;
  prompt: string | null;
  sourceAssetId: string | null;
  renderedAssetId: string | null;
  subtitleText: string | null;
  overlaySpec: Record<string, unknown> | null;
  transitionType: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VideoStoryboardWithScenes {
  storyboard: VideoStoryboard;
  scenes: VideoScene[];
}

export interface VideoLaunchResult {
  storyboard: VideoStoryboard;
  reservationId: string;
  jobId: string;
  deduplicated: boolean;
}

export interface LicensedAudioTrack {
  id: string;
  scope: string;
  organizationId: string | null;
  title: string;
  licenseType: string | null;
  licenseProvider: string | null;
  licenseReference: string | null;
  commercialUseAllowed: boolean;
  validFrom: string | null;
  validUntil: string | null;
  territories: string[];
  assetId: string | null;
  storageKey: string | null;
  durationSeconds: number;
  moodTags: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VideoEstimateRequest {
  targetDurationSeconds: number;
  includeVoiceover: boolean;
}

export interface CreateStoryboardRequest {
  mode: string;
  aspectRatio: string;
  targetDurationSeconds: number;
  channel?: string | null;
  conceptId?: string | null;
  voiceoverScript?: string | null;
  licensedAudioTrackId?: string | null;
}

export interface SceneInputRequest {
  durationSeconds: number;
  trimStartMs?: number | null;
  trimEndMs?: number | null;
  prompt?: string | null;
  sourceAssetId?: string | null;
  subtitleText?: string | null;
  overlaySpec?: Record<string, unknown> | null;
  transitionType?: string | null;
}

export interface UpdateScenesRequest {
  voiceoverScript?: string | null;
  licensedAudioTrackId?: string | null;
  subtitleTracks?: Record<string, unknown>[] | null;
  scenes: SceneInputRequest[];
}

export interface RenderStoryboardRequest {
  confirmPaidExecution: boolean;
  burnInSubtitles: boolean;
}

export interface RegisterAudioTrackRequest {
  title: string;
  licenseType?: string | null;
  licenseProvider?: string | null;
  licenseReference?: string | null;
  commercialUseAllowed: boolean;
  territories?: string[];
  storageKey?: string | null;
  durationSeconds: number;
  moodTags?: string[];
}
