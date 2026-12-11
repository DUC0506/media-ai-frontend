import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { JobsMonitorWorkspace } from '@/features/jobs/components/jobs-monitor-workspace';
import { VideoStudioWorkspace } from '@/features/video-studio/components/video-studio-workspace';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { renderWithProviders } from '@/test/test-utils';
import { AssetLibraryWorkspace } from '../components/asset-library-workspace';
import type { AssetView } from '../types/asset.types';
import type { JobDeadLetter } from '@/features/jobs/types/job.types';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/library',
}));

const server = setupServer();

function okEnvelope<T>(result: T, code = 200) {
  return HttpResponse.json(
    {
      success: true,
      code,
      errorCode: null,
      message: 'OK',
      traceId: null,
      timestamp: new Date().toISOString(),
      result,
    },
    { status: code }
  );
}

function seedContext(videoStudioEnabled = true) {
  useAuthStore.getState().setAuth('jwt-wave2b', {
    id: 'usr-1',
    email: 'owner@lumeskin.vn',
    roles: ['ROLE_USER'],
    fullName: 'Minh Anh',
  });
  useTenantStore.getState().setActiveOrg('org-1');
  useTenantStore.getState().setActiveWorkspace('ws-1');
  useTenantStore.getState().setActiveBrand('brand-1');

  server.use(
    http.get(`${envConfig.apiBaseUrl}/organizations`, () =>
      okEnvelope({
        content: [
          {
            id: 'org-1',
            name: 'LumeSkin Org',
            slug: 'lumeskin',
            segment: 'SME',
            status: 'ACTIVE',
            strictGovernanceFourEyes: false,
            createdBy: 'usr-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      })
    ),
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces`, () =>
      okEnvelope({
        content: [
          {
            id: 'ws-1',
            organizationId: 'org-1',
            name: 'Default Workspace',
            slug: 'default',
            status: 'ACTIVE',
            createdBy: 'usr-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      })
    ),
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands`, () =>
      okEnvelope({
        content: [
          {
            id: 'brand-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            name: 'LumeSkin',
            slug: 'lumeskin',
            industry: 'Beauty',
            status: 'ACTIVE',
            createdBy: 'usr-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      })
    ),
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/subscription`, () =>
      okEnvelope({
        organizationId: 'org-1',
        planCode: videoStudioEnabled ? 'SME_PRO' : 'SME_STARTER',
        planName: videoStudioEnabled ? 'SME Pro' : 'SME Starter',
        entitlements: {
          VIDEO_STUDIO_ENABLED: { enabled: videoStudioEnabled },
        },
        quotas: {},
      })
    ),
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/usage/credits`, () =>
      okEnvelope({
        monthlyLimit: 1000,
        used: 100,
        reserved: 0,
        remaining: 900,
      })
    ),
    http.get(
      `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/campaigns`,
      () =>
        okEnvelope({
          content: [
            {
              id: 'camp-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              name: 'Tet Serum Launch',
              status: 'ACTIVE',
              campaignCreditCap: 500,
              createdBy: 'usr-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          page: 0,
          size: 20,
          totalElements: 1,
          totalPages: 1,
          first: true,
          last: true,
        })
    )
  );
}

describe('Wave 2B — Asset Library, Async Jobs & Video Studio', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
  });
  afterAll(() => server.close());

  it('creates a folder, uploads via presigned S3 flow, and requests download URL in Asset Library', async () => {
    seedContext(true);
    const user = userEvent.setup();
    let uploadInitCalled = false;
    let presignedPutCalled = false;
    let uploadCompleteCalled = false;

    let folders = [
      {
        id: 'fld-1',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        brandId: 'brand-1',
        parentFolderId: null,
        name: 'Hero Visuals',
        createdBy: 'usr-1',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];
    let assets: AssetView[] = [
      {
        id: 'ast-1',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        brandId: 'brand-1',
        folderId: 'fld-1',
        title: 'Serum Bottle Packshot',
        assetType: 'IMAGE',
        status: 'ACTIVE',
        sourceType: 'UPLOADED',
        provenance: null,
        rights: null,
        tags: ['hero'],
        metadata: null,
        currentVersionNo: 1,
        createdBy: 'usr-1',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/folders`, () =>
        okEnvelope({
          content: folders,
          page: 0,
          size: 100,
          totalElements: folders.length,
          totalPages: 1,
          first: true,
          last: true,
        })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/folders`,
        async ({ request }) => {
          const body = (await request.json()) as { name: string };
          const created = {
            id: 'fld-2',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            parentFolderId: null,
            name: body.name,
            createdBy: 'usr-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          };
          folders = [...folders, created];
          return okEnvelope(created, 201);
        }
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/assets`, () =>
        okEnvelope({
          content: assets,
          page: 0,
          size: 12,
          totalElements: assets.length,
          totalPages: 1,
          first: true,
          last: true,
        })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/assets/upload-init`,
        async ({ request }) => {
          uploadInitCalled = true;
          const body = (await request.json()) as { title: string; contentType: string; expectedSizeBytes: number };
          const pendingAsset = {
            id: 'ast-2',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            folderId: null,
            title: body.title,
            assetType: 'IMAGE',
            status: 'PENDING_UPLOAD',
            sourceType: 'UPLOADED',
            provenance: null,
            rights: null,
            tags: ['tet'],
            metadata: null,
            currentVersionNo: 1,
            createdBy: 'usr-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          };
          return okEnvelope(
            {
              asset: pendingAsset,
              version: {
                id: 'ver-2',
                assetId: 'ast-2',
                versionNo: 1,
                storageVisibility: 'PRIVATE',
                storageBucket: 'media-ai-private',
                storageKey: 'org-1/brand-1/ast-2/v1',
                contentType: body.contentType,
                sizeBytes: body.expectedSizeBytes,
                sha256Checksum: null,
                provenance: null,
                status: 'PENDING_UPLOAD',
                createdBy: 'usr-1',
                createdAt: '2026-12-01T00:00:00Z',
              },
              presignedUploadUrl: 'https://s3.local/presigned-put',
              expiresInSeconds: 300,
            },
            201
          );
        }
      ),
      http.put('https://s3.local/presigned-put', () => {
        presignedPutCalled = true;
        return new HttpResponse(null, { status: 200 });
      }),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/assets/ast-2/upload-complete`,
        () => {
          uploadCompleteCalled = true;
          const active = {
            id: 'ast-2',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            folderId: null,
            title: 'Tet Banner',
            assetType: 'IMAGE',
            status: 'ACTIVE',
            sourceType: 'UPLOADED',
            provenance: null,
            rights: null,
            tags: ['tet'],
            metadata: null,
            currentVersionNo: 1,
            createdBy: 'usr-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          };
          assets = [...assets, active];
          return okEnvelope(active);
        }
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/assets/ast-1/download-url`,
        () =>
          okEnvelope({
            assetId: 'ast-1',
            versionNo: 1,
            contentType: 'image/png',
            sizeBytes: 2048,
            downloadUrl: 'https://s3.local/presigned-get-ast-1',
            expiresInSeconds: 300,
          })
      )
    );

    renderWithProviders(<AssetLibraryWorkspace />);

    await waitFor(() => expect(screen.getByText('Serum Bottle Packshot')).toBeInTheDocument());
    expect(screen.getByText('Hero Visuals')).toBeInTheDocument();

    // Create folder
    const folderInput = screen.getByPlaceholderText('New folder name...');
    await user.type(folderInput, 'Tet 2026');
    await user.click(screen.getByRole('button', { name: 'Create folder' }));
    await waitFor(() => expect(screen.getByText('Tet 2026')).toBeInTheDocument());

    // Quick download URL
    await user.click(screen.getByRole('button', { name: 'Download' }));
    await waitFor(() =>
      expect(screen.getByText('https://s3.local/presigned-get-ast-1')).toBeInTheDocument()
    );

    // Upload via Presigned S3 (automatic under the hood)
    await user.click(screen.getByRole('button', { name: 'Upload File' }));
    const fileInput = screen.getByLabelText('File *');
    const file = new File(['hello-img'], 'tet-banner.png', { type: 'image/png' });
    await user.upload(fileInput, file);
    await user.clear(screen.getByLabelText('Display name'));
    await user.type(screen.getByLabelText('Display name'), 'Tet Banner');
    await user.click(screen.getByRole('button', { name: 'Upload Now' }));

    await waitFor(() => expect(screen.getByText('Tet Banner')).toBeInTheDocument());
    expect(uploadInitCalled).toBe(true);
    expect(presignedPutCalled).toBe(true);
    expect(uploadCompleteCalled).toBe(true);
  });

  it('monitors async jobs, cancels in-flight job, and requeues dead-lettered job', async () => {
    seedContext(true);
    const user = userEvent.setup();

    let jobs = [
      {
        id: 'job-run-1',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        brandId: 'brand-1',
        jobType: 'VIDEO_RENDER',
        status: 'RUNNING',
        priority: 5,
        idempotencyKey: 'idem-1',
        attemptCount: 1,
        maxAttempts: 3,
        timeoutSeconds: 120,
        reservedCredits: 25,
        actualCredits: null,
        nextRunAt: null,
        startedAt: '2026-12-01T00:00:00Z',
        completedAt: null,
        cancelledAt: null,
        lastErrorCode: null,
        lastErrorMessage: null,
        traceId: 'trace-1',
        createdBy: 'usr-1',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];

    let deadLetters: JobDeadLetter[] = [
      {
        id: 'dl-1',
        organizationId: 'org-1',
        jobId: 'job-dead-1',
        jobType: 'IMAGE_GENERATION',
        finalErrorCode: 'PROVIDER_TIMEOUT',
        finalErrorMessage: 'Upstream provider timed out after 3 attempts',
        payload: { prompt: 'Tet serum' },
        deadLetteredAt: '2026-12-01T00:00:00Z',
        requeuedAt: null,
        requeuedBy: null,
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/jobs`, () =>
        okEnvelope({
          content: jobs,
          page: 0,
          size: 20,
          totalElements: jobs.length,
          totalPages: 1,
          first: true,
          last: true,
        })
      ),
      http.post(`${envConfig.apiBaseUrl}/organizations/org-1/jobs/job-run-1/cancel`, () => {
        jobs = [{ ...jobs[0], status: 'CANCELLED' }];
        return okEnvelope(jobs[0]);
      }),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/jobs/dead-letters`, () =>
        okEnvelope({
          content: deadLetters,
          page: 0,
          size: 20,
          totalElements: deadLetters.length,
          totalPages: 1,
          first: true,
          last: true,
        })
      ),
      http.post(`${envConfig.apiBaseUrl}/organizations/org-1/jobs/job-dead-1/requeue`, () => {
        deadLetters = [{ ...deadLetters[0], requeuedAt: '2026-12-01T01:00:00Z' }];
        return okEnvelope({ ...jobs[0], id: 'job-dead-1', status: 'QUEUED' });
      })
    );

    renderWithProviders(<JobsMonitorWorkspace />);

    await waitFor(() => expect(screen.getByText('Short video rendering')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.getAllByText('Cancelled').length).toBeGreaterThan(0));

    await user.click(screen.getByRole('button', { name: /Failed Tasks to Retry/i }));
    await waitFor(() => expect(screen.getByText('IMAGE GENERATION')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Retry Task' }));
    await waitFor(() => expect(screen.getByText('Queued for retry')).toBeInTheDocument());
  });

  it('shows locked upgrade panel in Video Studio when VIDEO_STUDIO_ENABLED is false', async () => {
    seedContext(false);
    renderWithProviders(<VideoStudioWorkspace />);

    await waitFor(() =>
      expect(
        screen.getByText('Short Video Studio is not enabled on your current plan')
      ).toBeInTheDocument()
    );
  });

  it('estimates cost, creates <=15s storyboard, saves scenes, and launches render with Idempotency-Key', async () => {
    seedContext(true);
    const user = userEvent.setup();
    let capturedRenderIdempotencyKey: string | null = null;

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/video-studio/capabilities`, () =>
        okEnvelope({
          providerCode: 'RUNWAY_STUB',
          supportsScriptToVideo: true,
          supportsImageToVideo: true,
          supportsSceneAssembly: true,
          supportsTrimming: true,
          supportsVoiceoverMuxing: true,
          supportsAudioTrackMixing: true,
          supportsSubtitleBurnIn: true,
          supportsSubtitleSidecarSrtVtt: true,
          supportedAspectRatios: ['9:16', '16:9', '1:1'],
          supportedExportFormats: ['MP4'],
          providerMaxDurationSeconds: 15,
        })
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/campaigns`, () =>
        okEnvelope({
          content: [
            {
              id: 'camp-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              name: 'Tet Serum Launch',
              status: 'ACTIVE',
              campaignCreditCap: 500,
              createdBy: 'usr-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          page: 0,
          size: 20,
          totalElements: 1,
          totalPages: 1,
          first: true,
          last: true,
        })
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/audio-library/tracks`, () =>
        okEnvelope([
          {
            id: 'trk-1',
            scope: 'SYSTEM',
            organizationId: null,
            title: 'Tet Lo-Fi Beat',
            licenseType: 'ROYALTY_FREE',
            licenseProvider: 'MediaAI Audio',
            licenseReference: 'LIC-01',
            commercialUseAllowed: true,
            validFrom: null,
            validUntil: null,
            territories: ['VN'],
            assetId: null,
            storageKey: 'audio/tet-lofi.mp3',
            durationSeconds: 15,
            moodTags: ['tet', 'upbeat'],
            active: true,
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ])
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/campaigns/camp-1/videos/estimate-cost`,
        () =>
          okEnvelope({
            estimatedCredits: 35,
            estimatedCostMicroUsd: 350000,
            campaignWithinCap: true,
            organizationCreditLimit: 1000,
          })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/campaigns/camp-1/videos/storyboards`,
        () =>
          okEnvelope(
            {
              id: 'sb-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              campaignId: 'camp-1',
              creativeItemId: 'ci-1',
              mode: 'SCRIPT_TO_VIDEO',
              aspectRatio: '9:16',
              targetDurationSeconds: 12,
              voiceoverScript: null,
              voiceoverAssetId: null,
              subtitleTracks: [],
              licensedAudioTrackId: 'trk-1',
              renderStatus: 'DRAFT',
              idempotencyKey: null,
              lockVersion: 0,
              createdBy: 'usr-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
            201
          )
      ),
      http.put(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/storyboards/sb-1/scenes`,
        () =>
          okEnvelope({
            storyboard: {
              id: 'sb-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              campaignId: 'camp-1',
              creativeItemId: 'ci-1',
              mode: 'SCRIPT_TO_VIDEO',
              aspectRatio: '9:16',
              targetDurationSeconds: 12,
              voiceoverScript: null,
              voiceoverAssetId: null,
              subtitleTracks: [],
              licensedAudioTrackId: 'trk-1',
              renderStatus: 'READY',
              idempotencyKey: null,
              lockVersion: 1,
              createdBy: 'usr-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
            scenes: [],
          })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/storyboards/sb-1/render`,
        ({ request }) => {
          capturedRenderIdempotencyKey = request.headers.get('Idempotency-Key');
          return okEnvelope(
            {
              storyboard: {
                id: 'sb-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                campaignId: 'camp-1',
                creativeItemId: 'ci-1',
                mode: 'SCRIPT_TO_VIDEO',
                aspectRatio: '9:16',
                targetDurationSeconds: 12,
                voiceoverScript: null,
                voiceoverAssetId: null,
                subtitleTracks: [],
                licensedAudioTrackId: 'trk-1',
                renderStatus: 'QUEUED',
                idempotencyKey: capturedRenderIdempotencyKey,
                lockVersion: 2,
                createdBy: 'usr-1',
                createdAt: '2026-12-01T00:00:00Z',
                updatedAt: '2026-12-01T00:00:00Z',
              },
              reservationId: 'res-99',
              jobId: 'job-vid-99',
              deduplicated: false,
            },
            202
          );
        }
      )
    );

    renderWithProviders(<VideoStudioWorkspace />);

    await waitFor(() => expect(screen.getByText('RUNWAY_STUB')).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText('Tet Lo-Fi Beat')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Select' }));
    await user.click(screen.getByRole('button', { name: 'Preview Credit Cost' }));
    await waitFor(() => expect(screen.getByText('Within campaign limit')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Create Scene Script' }));
    await waitFor(() => expect(screen.getByText('Scene Editor')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Save Scenes' }));
    await waitFor(() => expect(screen.getByText('Scenes saved.')).toBeInTheDocument());

    await user.click(screen.getByLabelText('I confirm using AI credits for this video'));
    await user.click(screen.getByRole('button', { name: 'Render Video' }));

    await waitFor(() => expect(screen.getByText(/job-vid-99/)).toBeInTheDocument());
    expect(capturedRenderIdempotencyKey).toBeTruthy();
  });
});
