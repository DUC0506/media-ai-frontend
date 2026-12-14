'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator, Film, Lock, Mic, Play, Plus, Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MorningPanel } from '@/components/ui/morning-panel';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useCampaigns } from '@/features/campaigns/hooks/use-campaigns';
import { useEntitlements } from '@/features/subscription/hooks/use-entitlements';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { humanizeVideoCapability, humanizeVideoTransition } from '@/lib/i18n/human-labels';
import { notify } from '@/stores/notification.store';
import {
  useAudioTracks,
  useCreateStoryboard,
  useEstimateVideoCost,
  useLaunchRender,
  useLaunchVoiceover,
  useRegisterAudioTrack,
  useUpdateStoryboardScenes,
  useVideoCapabilities,
} from '../hooks/use-video-studio';
import type {
  SceneInputRequest,
  VideoCostEstimateView,
  VideoLaunchResult,
  VideoMode,
  VideoStoryboard,
} from '../types/video-studio.types';
import { AudioLibraryPanel } from './audio-library-panel';

function buildInitialScenes(targetDurationSeconds: number): SceneInputRequest[] {
  const total = Math.max(1, Math.min(15, targetDurationSeconds));
  const s1 = Math.max(1, Math.floor(total / 3));
  const s2 = Math.max(1, Math.floor((total - s1) / 2));
  const s3 = Math.max(1, total - s1 - s2);
  return [
    { durationSeconds: s1, prompt: '', subtitleText: '', transitionType: 'CUT' },
    { durationSeconds: s2, prompt: '', subtitleText: '', transitionType: 'FADE' },
    { durationSeconds: s3, prompt: '', subtitleText: '', transitionType: 'DISSOLVE' },
  ];
}

function VideoStudioContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('videoStudio');
  const locale = useLocale();
  const { hasEntitlement, isLoading: entitlementsLoading } = useEntitlements(scope.orgId);
  const entitled = hasEntitlement('VIDEO_STUDIO_ENABLED');

  const capabilitiesQuery = useVideoCapabilities(scope.orgId, entitled);
  const campaignsQuery = useCampaigns(scope);
  const audioTracksQuery = useAudioTracks(scope.orgId, entitled);

  const estimateMutation = useEstimateVideoCost(scope);
  const createStoryboardMutation = useCreateStoryboard(scope);
  const updateScenesMutation = useUpdateStoryboardScenes(scope);
  const voiceoverMutation = useLaunchVoiceover(scope);
  const renderMutation = useLaunchRender(scope);
  const registerTrackMutation = useRegisterAudioTrack(scope.orgId);

  const [campaignId, setCampaignId] = React.useState('');
  const [mode, setMode] = React.useState<VideoMode>('SCRIPT_TO_VIDEO');
  const [aspectRatio, setAspectRatio] = React.useState('9:16');
  const [targetDurationSeconds, setTargetDurationSeconds] = React.useState(12);
  const [includeVoiceover, setIncludeVoiceover] = React.useState(true);
  const [voiceoverScript, setVoiceoverScript] = React.useState('');
  const [selectedAudioTrackId, setSelectedAudioTrackId] = React.useState<string | null>(null);

  const [costEstimate, setCostEstimate] = React.useState<VideoCostEstimateView | null>(null);
  const [storyboard, setStoryboard] = React.useState<VideoStoryboard | null>(null);
  const [scenes, setScenes] = React.useState<SceneInputRequest[]>(() => buildInitialScenes(12));
  const [confirmPaidExecution, setConfirmPaidExecution] = React.useState(false);
  const [burnInSubtitles, setBurnInSubtitles] = React.useState(false);
  const [launchResult, setLaunchResult] = React.useState<VideoLaunchResult | null>(null);
  const [actionMessage, setActionMessage] = React.useState<string | null>(null);

  if (entitlementsLoading || (entitled && capabilitiesQuery.isLoading)) {
    return <LoadingSpinner text={t('loading')} />;
  }

  const isCapabilityForbidden =
    capabilitiesQuery.error instanceof ApiError && capabilitiesQuery.error.status === 403;

  if (!entitled || isCapabilityForbidden) {
    return (
      <MorningPanel className="border border-[var(--border-subtle)] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <Badge variant="apricot" className="w-fit gap-1">
              <Lock className="h-3 w-3" />
              {t('locked.badge')}
            </Badge>
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
              {t('locked.title')}
            </h1>
            <p className="max-w-xl text-sm text-[var(--text-body)]">{t('locked.description')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/campaigns">
              <Button type="button" variant="primary" size="sm">
                {t('locked.campaignsCta')}
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href="/studio">
              <Button type="button" variant="outline" size="sm">
                {t('locked.studioCta')}
              </Button>
            </Link>
          </div>
        </div>
      </MorningPanel>
    );
  }

  const capabilities = capabilitiesQuery.data;
  const campaigns = campaignsQuery.data?.content ?? [];
  const effectiveCampaignId = campaignId || campaigns[0]?.id || '';
  const tracks = audioTracksQuery.data ?? [];
  const aspectRatios =
    capabilities?.supportedAspectRatios && capabilities.supportedAspectRatios.length > 0
      ? capabilities.supportedAspectRatios
      : ['9:16', '16:9', '1:1'];

  const totalSceneDuration = scenes.reduce((sum, s) => sum + (s.durationSeconds || 0), 0);

  const handleEstimate = async () => {
    if (!effectiveCampaignId) return;
    setActionMessage(null);
    try {
      const estimate = await estimateMutation.mutateAsync({
        campaignId: effectiveCampaignId,
        payload: {
          targetDurationSeconds: Math.max(1, Math.min(15, targetDurationSeconds)),
          includeVoiceover,
        },
      });
      setCostEstimate(estimate);
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to estimate video cost');
    }
  };

  const handleCreateStoryboard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveCampaignId) return;
    setActionMessage(null);
    setLaunchResult(null);
    const cappedDuration = Math.max(1, Math.min(15, targetDurationSeconds));
    try {
      const created = await createStoryboardMutation.mutateAsync({
        campaignId: effectiveCampaignId,
        payload: {
          mode,
          aspectRatio,
          targetDurationSeconds: cappedDuration,
          channel: 'TIKTOK',
          voiceoverScript: voiceoverScript.trim() || undefined,
          licensedAudioTrackId: selectedAudioTrackId || undefined,
        },
      });
      setStoryboard(created);
      setScenes(buildInitialScenes(cappedDuration));
      setActionMessage(t('storyboardCreated'));
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to create storyboard');
    }
  };

  const handleSaveScenes = async () => {
    if (!storyboard) return;
    setActionMessage(null);
    try {
      const updated = await updateScenesMutation.mutateAsync({
        storyboardId: storyboard.id,
        payload: {
          voiceoverScript: voiceoverScript.trim() || undefined,
          licensedAudioTrackId: selectedAudioTrackId || undefined,
          scenes,
        },
      });
      setStoryboard(updated.storyboard);
      setActionMessage(t('scenesSaved'));
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to save scenes');
    }
  };

  const handleLaunchVoiceover = async () => {
    if (!storyboard || !confirmPaidExecution) return;
    try {
      const res = await voiceoverMutation.mutateAsync({
        storyboardId: storyboard.id,
        confirmPaidExecution: true,
      });
      setLaunchResult(res);
      setStoryboard(res.storyboard);
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to generate voiceover');
    }
  };

  const handleLaunchRender = async () => {
    if (!storyboard || !confirmPaidExecution) return;
    try {
      const res = await renderMutation.mutateAsync({
        storyboardId: storyboard.id,
        payload: {
          confirmPaidExecution: true,
          burnInSubtitles,
        },
      });
      setLaunchResult(res);
      setStoryboard(res.storyboard);
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to launch render');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Film className="h-5 w-5 text-[var(--brand-accent)]" />
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title')}
            </h1>
            <Badge variant="mint" className="font-mono text-[11px]">
              &le; 15s
            </Badge>
            {capabilities && (
              <Badge variant="outline" className="font-mono text-[11px]">
                {capabilities.providerCode}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>

        <Link href="/jobs">
          <Button type="button" variant="outline" size="sm">
            {t('viewJobsBtn')}
          </Button>
        </Link>
      </div>

      {/* Capability pills */}
      {capabilities && (
        <div className="flex flex-wrap gap-2">
          {capabilities.supportsScriptToVideo && (
            <Badge variant="outline">{humanizeVideoCapability('SCRIPT_TO_VIDEO', locale)}</Badge>
          )}
          {capabilities.supportsImageToVideo && (
            <Badge variant="outline">{humanizeVideoCapability('IMAGE_TO_VIDEO', locale)}</Badge>
          )}
          {capabilities.supportsVoiceoverMuxing && <Badge variant="outline">Voiceover Muxing</Badge>}
          {capabilities.supportsAudioTrackMixing && <Badge variant="outline">Audio Mixing</Badge>}
          {capabilities.supportsSubtitleBurnIn && <Badge variant="outline">Subtitle Burn-in</Badge>}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          {/* Config & Cost Estimate */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('config.title')}</CardTitle>
              <CardDescription>{t('config.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => void handleCreateStoryboard(e)} className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="video-campaign" className="text-xs font-medium text-[var(--text-primary)]">
                      {t('config.campaignLabel')}
                    </label>
                    <select
                      id="video-campaign"
                      value={effectiveCampaignId}
                      onChange={(e) => setCampaignId(e.target.value)}
                      className="h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                    >
                      {campaigns.length === 0 ? (
                        <option value="">{t('config.noCampaigns')}</option>
                      ) : (
                        campaigns.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="video-mode" className="text-xs font-medium text-[var(--text-primary)]">
                      {t('config.modeLabel')}
                    </label>
                    <select
                      id="video-mode"
                      value={mode}
                      onChange={(e) => setMode(e.target.value as VideoMode)}
                      className="h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                    >
                      <option
                        value="SCRIPT_TO_VIDEO"
                        disabled={capabilities ? !capabilities.supportsScriptToVideo : false}
                      >
                        SCRIPT_TO_VIDEO
                      </option>
                      <option
                        value="IMAGE_TO_VIDEO"
                        disabled={capabilities ? !capabilities.supportsImageToVideo : false}
                      >
                        IMAGE_TO_VIDEO
                      </option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="video-aspect" className="text-xs font-medium text-[var(--text-primary)]">
                      {t('config.aspectRatioLabel')}
                    </label>
                    <select
                      id="video-aspect"
                      value={aspectRatio}
                      onChange={(e) => setAspectRatio(e.target.value)}
                      className="h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                    >
                      {aspectRatios.map((ratio) => (
                        <option key={ratio} value={ratio}>
                          {ratio}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="video-duration" className="text-xs font-medium text-[var(--text-primary)]">
                      {t('config.durationLabel')}
                    </label>
                    <Input
                      id="video-duration"
                      type="number"
                      min={1}
                      max={15}
                      value={targetDurationSeconds}
                      onChange={(e) =>
                        setTargetDurationSeconds(
                          Math.max(1, Math.min(15, Number(e.target.value) || 1))
                        )
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="video-vo-script" className="text-xs font-medium text-[var(--text-primary)]">
                    {t('config.voiceoverScriptLabel')}
                  </label>
                  <textarea
                    id="video-vo-script"
                    rows={3}
                    value={voiceoverScript}
                    onChange={(e) => setVoiceoverScript(e.target.value)}
                    placeholder={t('config.voiceoverScriptPlaceholder')}
                    className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-[var(--text-body)]">
                  <input
                    type="checkbox"
                    checked={includeVoiceover}
                    onChange={(e) => setIncludeVoiceover(e.target.checked)}
                  />
                  <span>{t('config.includeVoiceover')}</span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    disabled={!effectiveCampaignId || estimateMutation.isPending}
                    onClick={() => void handleEstimate()}
                  >
                    <Calculator className="mr-1.5 h-3.5 w-3.5" />
                    {t('config.estimateBtn')}
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={!effectiveCampaignId || createStoryboardMutation.isPending}
                  >
                    <Plus className="mr-1.5 h-3.5 w-3.5" />
                    {t('config.createStoryboardBtn')}
                  </Button>
                </div>

                {costEstimate && (
                  <div className="flex flex-wrap items-center gap-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                    <div>
                      <span className="text-[var(--text-muted)]">{t('estimate.credits')}:</span>{' '}
                      <span className="font-mono font-semibold">
                        {costEstimate.estimatedCredits}
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)]">{t('estimate.usd')}:</span>{' '}
                      <span className="font-mono font-semibold">
                        ${(costEstimate.estimatedCostMicroUsd / 1_000_000).toFixed(4)}
                      </span>
                    </div>
                    <Badge variant={costEstimate.campaignWithinCap ? 'mint' : 'apricot'}>
                      {costEstimate.campaignWithinCap
                        ? t('estimate.withinCap')
                        : t('estimate.overCap')}
                    </Badge>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>

          {/* Scene Editor + Paid Execution */}
          {storyboard && (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{t('scenes.title')}</CardTitle>
                    <CardDescription className="font-mono text-xs">
                      {storyboard.id} · {storyboard.renderStatus}
                    </CardDescription>
                  </div>
                  <Badge variant={totalSceneDuration > 15 ? 'apricot' : 'mint'} className="font-mono">
                    {totalSceneDuration}s / 15s
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {actionMessage && (
                  <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/40 px-3 py-2 text-xs text-[var(--text-primary)]">
                    {actionMessage}
                  </div>
                )}

                <div className="space-y-3">
                  {scenes.map((scene, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                          {t('scenes.sceneIndex', { index: idx + 1 })}
                        </span>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={1}
                            max={15}
                            value={scene.durationSeconds}
                            aria-label={t('scenes.durationLabel')}
                            onChange={(e) => {
                              const val = Math.max(1, Math.min(15, Number(e.target.value) || 1));
                              setScenes((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, durationSeconds: val } : item
                                )
                              );
                            }}
                            className="h-8 w-20 text-xs"
                          />
                          <select
                            value={scene.transitionType ?? 'CUT'}
                            aria-label={t('scenes.transitionLabel')}
                            onChange={(e) =>
                              setScenes((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, transitionType: e.target.value } : item
                                )
                              )
                            }
                            className="h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                          >
                            <option value="CUT">{humanizeVideoTransition('CUT', locale)}</option>
                            <option value="FADE">{humanizeVideoTransition('FADE', locale)}</option>
                            <option value="DISSOLVE">
                              {humanizeVideoTransition('DISSOLVE', locale)}
                            </option>
                          </select>
                          {scenes.length > 1 && (
                            <button
                              type="button"
                              aria-label={t('scenes.removeBtn')}
                              onClick={() =>
                                setScenes((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="rounded p-1 text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <Input
                        value={scene.prompt ?? ''}
                        onChange={(e) =>
                          setScenes((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, prompt: e.target.value } : item
                            )
                          )
                        }
                        placeholder={t('scenes.promptPlaceholder')}
                        className="h-9 text-xs"
                      />
                      <Input
                        value={scene.subtitleText ?? ''}
                        onChange={(e) =>
                          setScenes((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, subtitleText: e.target.value } : item
                            )
                          )
                        }
                        placeholder={t('scenes.subtitlePlaceholder')}
                        className="h-9 text-xs"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={scenes.length >= 12}
                    onClick={() =>
                      setScenes((prev) => [
                        ...prev,
                        { durationSeconds: 2, prompt: '', subtitleText: '', transitionType: 'CUT' },
                      ])
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    {t('scenes.addBtn')}
                  </Button>
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    disabled={totalSceneDuration > 15 || updateScenesMutation.isPending}
                    onClick={() => void handleSaveScenes()}
                  >
                    {t('scenes.saveBtn')}
                  </Button>
                </div>

                {/* Paid Execution Guard */}
                <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
                  <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <input
                      type="checkbox"
                      checked={confirmPaidExecution}
                      onChange={(e) => setConfirmPaidExecution(e.target.checked)}
                    />
                    <span>{t('launch.confirmPaidLabel')}</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-[var(--text-body)]">
                    <input
                      type="checkbox"
                      checked={burnInSubtitles}
                      disabled={capabilities ? !capabilities.supportsSubtitleBurnIn : false}
                      onChange={(e) => setBurnInSubtitles(e.target.checked)}
                    />
                    <span>{t('launch.burnInSubtitlesLabel')}</span>
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!confirmPaidExecution || voiceoverMutation.isPending}
                      onClick={() => void handleLaunchVoiceover()}
                    >
                      <Mic className="mr-1.5 h-3.5 w-3.5" />
                      {t('launch.voiceoverBtn')}
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={!confirmPaidExecution || renderMutation.isPending}
                      onClick={() => void handleLaunchRender()}
                    >
                      <Play className="mr-1.5 h-3.5 w-3.5" />
                      {t('launch.renderBtn')}
                    </Button>
                  </div>
                </div>

                {launchResult && (
                  <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/50 p-3 text-xs">
                    <p className="font-semibold text-[var(--text-primary)]">
                      {t('launch.queuedTitle')}
                    </p>
                    <p className="mt-1 font-mono text-[11px]">
                      Job: {launchResult.jobId} · Reservation: {launchResult.reservationId}
                    </p>
                    <Link
                      href="/jobs"
                      className="mt-2 inline-flex items-center gap-1 font-semibold underline"
                    >
                      {t('launch.trackInJobs')}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Licensed Audio Library */}
        <AudioLibraryPanel
          tracks={tracks}
          selectedTrackId={selectedAudioTrackId}
          onSelectTrack={setSelectedAudioTrackId}
          onRegisterTrack={(payload) => registerTrackMutation.mutateAsync(payload)}
          isRegistering={registerTrackMutation.isPending}
        />
      </div>
    </div>
  );
}

export function VideoStudioWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <VideoStudioContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
