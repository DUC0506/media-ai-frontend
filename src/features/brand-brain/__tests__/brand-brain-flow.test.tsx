import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { renderWithProviders } from '@/test/test-utils';
import { BrandBrainEditorView } from '../components/brand-brain-editor-view';
import { FirstCreativeView } from '../components/first-creative-view';
import { OnboardingWizardView } from '../components/onboarding-wizard-view';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/onboarding',
}));

const server = setupServer();

function seedTenantAndAuth() {
  useAuthStore.getState().setAuth('jwt-wave1', {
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
      HttpResponse.json({
        success: true,
        code: 200,
        errorCode: null,
        message: 'OK',
        traceId: null,
        timestamp: new Date().toISOString(),
        result: {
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
        },
      })
    ),
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces`, () =>
      HttpResponse.json({
        success: true,
        code: 200,
        errorCode: null,
        message: 'OK',
        traceId: null,
        timestamp: new Date().toISOString(),
        result: {
          content: [
            {
              id: 'ws-1',
              organizationId: 'org-1',
              name: 'Main Workspace',
              slug: 'main',
              defaultLocale: 'vi',
              timezone: 'Asia/Ho_Chi_Minh',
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
        },
      })
    ),
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands`, () =>
      HttpResponse.json({
        success: true,
        code: 200,
        errorCode: null,
        message: 'OK',
        traceId: null,
        timestamp: new Date().toISOString(),
        result: {
          content: [
            {
              id: 'brand-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              name: 'LumeSkin',
              slug: 'lumeskin',
              industry: 'Beauty',
              websiteUrl: 'https://lumeskin.vn',
              primaryLanguage: 'vi',
              status: 'ACTIVE',
              createdBy: 'usr-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          page: 0,
          size: 50,
          totalElements: 1,
          totalPages: 1,
          first: true,
          last: true,
        },
      })
    )
  );
}

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  useAuthStore.getState().clearAuth();
  useTenantStore.getState().resetTenant();
});
afterAll(() => server.close());

describe('Wave 1 Brand Brain Flows', () => {
  it('renders OnboardingWizardView, adds a URL source, and triggers analysis with Idempotency-Key', async () => {
    const user = userEvent.setup();
    seedTenantAndAuth();

    let capturedIdemKey: string | null = null;
    const base = `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/onboarding/sessions`;

    server.use(
      http.get(base, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            content: [
              {
                id: 'sess-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                status: 'CREATED',
                totalSources: 1,
                succeededSources: 1,
                failedSources: 0,
                skippedSources: 0,
                totalBytesIngested: 2048,
                activeJobId: null,
                lockVersion: 1,
                ttfv: null,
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
          },
        })
      ),
      http.get(`${base}/sess-1`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            session: {
              id: 'sess-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              status: 'CREATED',
              totalSources: 1,
              succeededSources: 1,
              failedSources: 0,
              skippedSources: 0,
              totalBytesIngested: 2048,
              activeJobId: null,
              lockVersion: 1,
              ttfv: null,
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
            sources: [
              {
                id: 'src-1',
                sessionId: 'sess-1',
                sourceType: 'WEBSITE_URL',
                capabilityTier: 'TIER_1_PUBLIC',
                rawLocator: 'https://lumeskin.vn',
                normalizedLocator: 'https://lumeskin.vn',
                detectedDomain: 'lumeskin.vn',
                assetId: null,
                connectionId: null,
                contentType: 'text/html',
                sizeBytes: 2048,
                healthStatus: 'SUCCEEDED',
                retryCount: 0,
                guidanceNote: null,
                errorCode: null,
                errorMessage: null,
                lastAttemptedAt: null,
                createdAt: '2026-12-01T00:00:00Z',
              },
            ],
          },
        })
      ),
      http.post(`${base}/sess-1/sources`, () =>
        HttpResponse.json(
          {
            success: true,
            code: 201,
            errorCode: null,
            message: 'Created',
            traceId: null,
            timestamp: new Date().toISOString(),
            result: {
              id: 'src-2',
              sessionId: 'sess-1',
              sourceType: 'WEBSITE_URL',
              capabilityTier: 'TIER_1_PUBLIC',
              rawLocator: 'https://lumeskin.vn/about',
              normalizedLocator: 'https://lumeskin.vn/about',
              detectedDomain: 'lumeskin.vn',
              assetId: null,
              connectionId: null,
              contentType: null,
              sizeBytes: 0,
              healthStatus: 'PENDING',
              retryCount: 0,
              guidanceNote: null,
              errorCode: null,
              errorMessage: null,
              lastAttemptedAt: null,
              createdAt: '2026-12-01T00:00:00Z',
            },
          },
          { status: 201 }
        )
      ),
      http.post(`${base}/sess-1/analyze`, ({ request }) => {
        capturedIdemKey = request.headers.get('idempotency-key');
        return HttpResponse.json(
          {
            success: true,
            code: 202,
            errorCode: null,
            message: 'Queued',
            traceId: null,
            timestamp: new Date().toISOString(),
            result: {
              session: {
                id: 'sess-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                status: 'ANALYZING',
                totalSources: 1,
                succeededSources: 1,
                failedSources: 0,
                skippedSources: 0,
                totalBytesIngested: 2048,
                activeJobId: 'job-1',
                lockVersion: 2,
                ttfv: null,
                createdAt: '2026-12-01T00:00:00Z',
                updatedAt: '2026-12-01T00:00:00Z',
              },
              jobId: 'job-1',
              jobStatus: 'QUEUED',
              deduplicated: false,
            },
          },
          { status: 202 }
        );
      })
    );

    renderWithProviders(<OnboardingWizardView />, { locale: 'en' });

    await waitFor(() => {
      expect(screen.getByText('https://lumeskin.vn')).toBeInTheDocument();
    });

    const urlInput = screen.getByLabelText('Add Website URL');
    await user.clear(urlInput);
    await user.type(urlInput, 'https://lumeskin.vn/about');
    await user.click(screen.getByRole('button', { name: 'Add URL' }));

    await user.click(screen.getByRole('button', { name: /Analyze & Build Brand Brain/i }));
    await waitFor(() => {
      expect(capturedIdemKey).toBeTruthy();
    });
  });

  it('renders BrandBrainEditorView with provenance badges and approves draft with expectedLockVersion', async () => {
    const user = userEvent.setup();
    seedTenantAndAuth();

    let approvePayload: Record<string, unknown> | null = null;
    const base = `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/brand-brain`;

    server.use(
      http.get(`${base}/versions`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: [
            {
              id: 'ver-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              versionNo: 1,
              status: 'DRAFT',
              sourceSessionId: 'sess-1',
              parentVersionId: null,
              summaryJson: {},
              overallConfidence: 0.91,
              approvedBy: null,
              approvedAt: null,
              archivedAt: null,
              lockVersion: 4,
              createdBy: 'usr-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
        })
      ),
      http.get(`${base}/versions/ver-1`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            version: {
              id: 'ver-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              versionNo: 1,
              status: 'DRAFT',
              sourceSessionId: 'sess-1',
              parentVersionId: null,
              summaryJson: {},
              overallConfidence: 0.91,
              approvedBy: null,
              approvedAt: null,
              archivedAt: null,
              lockVersion: 4,
              createdBy: 'usr-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
            pendingProposalCount: 0,
            attributes: [
              {
                id: 'attr-1',
                domainType: 'IDENTITY',
                attributeKey: 'brand_positioning',
                valueJson: { summary: 'Natural Vietnamese skincare' },
                originalExtractedValueJson: null,
                provenanceStatus: 'SOURCE_VERIFIED',
                originalProvenanceStatus: 'SOURCE_VERIFIED',
                confidence: 0.95,
                originalConfidence: 0.95,
                lifecycleStatus: 'ACTIVE',
                sourceId: 'src-1',
                evidenceJson: null,
                observedAt: null,
                extractionMethod: 'SCRAPE',
                reasoning: 'Extracted from homepage hero.',
                confirmedBy: null,
                confirmedAt: null,
                rejectedBy: null,
                rejectedAt: null,
                rejectionReason: null,
                proposedValueJson: null,
                proposedSourceId: null,
                proposedEvidenceJson: null,
                proposedConfidence: null,
                proposalStatus: null,
                lockVersion: 1,
                updatedAt: '2026-12-01T00:00:00Z',
              },
            ],
            products: [],
          },
        })
      ),
      http.get(`${base}/versions/ver-1/history`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: [],
        })
      ),
      http.get(`${base}/versions/diff`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            baseVersionId: null,
            baseVersionNo: 0,
            targetVersionId: 'ver-1',
            targetVersionNo: 1,
            addedCount: 1,
            removedCount: 0,
            modifiedCount: 0,
            pendingProposalCount: 0,
            unchangedCount: 0,
            entries: [],
          },
        })
      ),
      http.post(`${base}/versions/ver-1/approve`, async ({ request }) => {
        approvePayload = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'Approved',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            version: {
              id: 'ver-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              versionNo: 1,
              status: 'APPROVED',
              sourceSessionId: 'sess-1',
              parentVersionId: null,
              summaryJson: {},
              overallConfidence: 0.91,
              approvedBy: 'usr-1',
              approvedAt: '2026-12-01T01:00:00Z',
              archivedAt: null,
              lockVersion: 5,
              createdBy: 'usr-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T01:00:00Z',
            },
            pendingProposalCount: 0,
            attributes: [],
            products: [],
          },
        });
      })
    );

    renderWithProviders(<BrandBrainEditorView />, { locale: 'en' });

    await waitFor(() => {
      expect(screen.getByText('Natural Vietnamese skincare')).toBeInTheDocument();
    });
    expect(screen.getAllByText('SOURCE_VERIFIED').length).toBeGreaterThanOrEqual(2);

    await user.click(screen.getByRole('button', { name: 'Approve Version' }));
    await waitFor(() => {
      expect(approvePayload).toEqual({ expectedLockVersion: 4 });
    });
  });

  it('renders FirstCreativeView and confirms preview with Idempotency-Key', async () => {
    const user = userEvent.setup();
    seedTenantAndAuth();

    let capturedIdemKey: string | null = null;
    const base = `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/brand-brain`;

    server.use(
      http.get(`${base}/current`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            versionId: 'ver-1',
            versionNo: 1,
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            overallConfidence: 0.92,
            summaryJson: {},
            approvedAt: '2026-12-01T01:00:00Z',
            approvedBy: 'usr-1',
            activeAttributes: [],
            activeProducts: [],
          },
        })
      ),
      http.get(`${base}/first-creative`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            content: [
              {
                id: 'prop-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                brandBrainVersionId: 'ver-1',
                sessionId: 'sess-1',
                status: 'TEXT_READY',
                targetChannel: 'FACEBOOK',
                creativeType: 'SOCIAL_POST',
                objective: 'Tet launch',
                focusProductId: null,
                proposalsJson: { headline: 'Tet 2026 Glow' },
                brandBrainGroundingJson: {},
                previewAssetId: null,
                textJobId: 'job-t1',
                previewJobId: null,
                textIdempotencyKey: 'k1',
                confirmIdempotencyKey: null,
                reservedCredits: 15,
                actualCredits: 12,
                providerCode: 'LOCAL_STUB',
                modelCode: 'stub-1',
                errorCode: null,
                errorMessage: null,
                systemGenerationDurationMs: 400,
                lockVersion: 1,
                createdBy: 'usr-1',
                createdAt: '2026-12-01T01:05:00Z',
                updatedAt: '2026-12-01T01:05:00Z',
              },
            ],
            page: 0,
            size: 20,
            totalElements: 1,
            totalPages: 1,
            first: true,
            last: true,
          },
        })
      ),
      http.get(`${base}/first-creative/prop-1`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            id: 'prop-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            brandBrainVersionId: 'ver-1',
            sessionId: 'sess-1',
            status: 'TEXT_READY',
            targetChannel: 'FACEBOOK',
            creativeType: 'SOCIAL_POST',
            objective: 'Tet launch',
            focusProductId: null,
            proposalsJson: { headline: 'Tet 2026 Glow' },
            brandBrainGroundingJson: {},
            previewAssetId: null,
            textJobId: 'job-t1',
            previewJobId: null,
            textIdempotencyKey: 'k1',
            confirmIdempotencyKey: null,
            reservedCredits: 15,
            actualCredits: 12,
            providerCode: 'LOCAL_STUB',
            modelCode: 'stub-1',
            errorCode: null,
            errorMessage: null,
            systemGenerationDurationMs: 400,
            lockVersion: 1,
            createdBy: 'usr-1',
            createdAt: '2026-12-01T01:05:00Z',
            updatedAt: '2026-12-01T01:05:00Z',
          },
        })
      ),
      http.post(`${base}/first-creative/prop-1/confirm-preview`, ({ request }) => {
        capturedIdemKey = request.headers.get('idempotency-key');
        return HttpResponse.json(
          {
            success: true,
            code: 202,
            errorCode: null,
            message: 'Queued',
            traceId: null,
            timestamp: new Date().toISOString(),
            result: {
              proposal: {
                id: 'prop-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                brandBrainVersionId: 'ver-1',
                sessionId: 'sess-1',
                status: 'PREVIEW_GENERATING',
                targetChannel: 'FACEBOOK',
                creativeType: 'SOCIAL_POST',
                objective: 'Tet launch',
                focusProductId: null,
                proposalsJson: { headline: 'Tet 2026 Glow' },
                brandBrainGroundingJson: {},
                previewAssetId: null,
                textJobId: 'job-t1',
                previewJobId: 'job-p1',
                textIdempotencyKey: 'k1',
                confirmIdempotencyKey: capturedIdemKey,
                reservedCredits: 15,
                actualCredits: 12,
                providerCode: 'LOCAL_STUB',
                modelCode: 'stub-1',
                errorCode: null,
                errorMessage: null,
                systemGenerationDurationMs: 400,
                lockVersion: 2,
                createdBy: 'usr-1',
                createdAt: '2026-12-01T01:05:00Z',
                updatedAt: '2026-12-01T01:06:00Z',
              },
              deduplicated: false,
            },
          },
          { status: 202 }
        );
      })
    );

    renderWithProviders(<FirstCreativeView />, { locale: 'en' });

    await waitFor(() => {
      expect(screen.getByText(/Tet 2026 Glow/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Confirm & Generate Preview' }));
    await waitFor(() => {
      expect(capturedIdemKey).toBeTruthy();
    });
  });
});
