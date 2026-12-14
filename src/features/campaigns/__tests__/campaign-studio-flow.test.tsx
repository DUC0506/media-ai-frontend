import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { useTenantStore } from '@/stores/tenant.store';
import { renderWithProviders } from '@/test/test-utils';
import { CampaignStudioPageView } from '../components/campaign-studio-view';
import { CampaignsListView } from '../components/campaigns-list-view';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/campaigns',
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

function seedContext() {
  useAuthStore.getState().setAuth('jwt-wave2', {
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
  useStudioItemsStore.getState().clearCampaign('camp-1');
});
afterAll(() => server.close());

describe('Wave 2A Campaigns & Studio Flows', () => {
  it('renders CampaignsListView with seasonal suggestion and creates a campaign', async () => {
    const user = userEvent.setup();
    seedContext();

    let createdName: string | null = null;
    const base = `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/campaigns`;

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/seasonal-calendar/suggestions`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: [
            {
              code: 'TET_2027',
              name: 'Tet Nguyen Dan 2027',
              calendarType: 'LUNAR',
              eventDate: '2027-02-06',
              recommendedPlanningStartDate: '2026-12-20',
              daysUntilEvent: 60,
              inPlanningWindow: true,
              recommendedChannels: ['FACEBOOK', 'TIKTOK'],
              creativeAngleHint: 'Warm family gifting bundles',
              dataVersion: 'v1',
              sourceReference: 'VN_CAL',
              lunarCalendarCoverageWarning: null,
            },
          ],
        })
      ),
      http.get(base, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            content: [],
            page: 0,
            size: 20,
            totalElements: 0,
            totalPages: 0,
            first: true,
            last: true,
          },
        })
      ),
      http.post(base, async ({ request }) => {
        const body = (await request.json()) as { name: string };
        createdName = body.name;
        return HttpResponse.json(
          {
            success: true,
            code: 201,
            errorCode: null,
            message: 'Created',
            traceId: null,
            timestamp: new Date().toISOString(),
            result: {
              id: 'camp-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              name: body.name,
              status: 'DRAFT',
              brandBrainVersionId: 'ver-1',
              campaignCreditCap: null,
              reservedCredits: 0,
              spentCredits: 0,
              overageCredits: 0,
              lockVersion: 0,
              createdBy: 'usr-1',
              createdAt: '2026-12-06T00:00:00Z',
              updatedAt: '2026-12-06T00:00:00Z',
            },
          },
          { status: 201 }
        );
      })
    );

    renderWithProviders(<CampaignsListView />, { locale: 'en' });

    await waitFor(() => {
      expect(screen.getByText('Tet Nguyen Dan 2027')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Use This Holiday' }));
    await user.click(screen.getByRole('button', { name: 'Create Campaign' }));

    await waitFor(() => {
      expect(createdName).toBe('Tet Nguyen Dan 2027');
    });
  });

  it('estimates cost, generates content with Idempotency-Key, and applies Vietnamese typography', async () => {
    const user = userEvent.setup();
    seedContext();

    let capturedContentIdem: string | null = null;
    let capturedTypoText: string | null = null;

    const brandBase = `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1`;

    useStudioItemsStore.getState().upsertItems('camp-1', [
      {
        id: 'img-1',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        brandId: 'brand-1',
        campaignId: 'camp-1',
        conceptId: null,
        templateId: null,
        batchRunId: null,
        parentItemId: null,
        parentRevisionNo: null,
        variationType: null,
        studioType: 'IMAGE',
        formatType: 'PRODUCT_AD_IMAGE',
        channel: 'FACEBOOK',
        aspectRatio: '1:1',
        status: 'DRAFT_READY',
        currentRevisionNo: 1,
        approvedRevisionNo: null,
        idempotencyKey: null,
        lockVersion: 1,
        createdBy: 'usr-1',
        createdAt: '2026-12-06T00:00:00Z',
        updatedAt: '2026-12-06T00:00:00Z',
      },
    ]);

    server.use(
      http.get(`${brandBase}/campaigns/camp-1/workspace`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            campaign: {
              id: 'camp-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              name: 'Tet 2026',
              status: 'ACTIVE',
              brandBrainVersionId: 'ver-1',
              campaignCreditCap: 300,
              reservedCredits: 0,
              spentCredits: 10,
              overageCredits: 0,
              lockVersion: 1,
              createdBy: 'usr-1',
              createdAt: '2026-12-06T00:00:00Z',
              updatedAt: '2026-12-06T00:00:00Z',
            },
            briefs: [],
            strategies: [],
            concepts: [],
            reservations: [],
          },
        })
      ),
      http.get(`${brandBase}/creative-items/img-1/revisions`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: [
            {
              id: 'rev-1',
              organizationId: 'org-1',
              campaignId: 'camp-1',
              creativeItemId: 'img-1',
              revisionNo: 1,
              parentRevisionNo: null,
              changeSummary: 'Initial image',
              status: 'SUCCEEDED',
              promptSnapshot: null,
              textPayload: null,
              assetId: 'asset-1',
              assetVersionNo: 1,
              assetSha256Checksum: null,
              overlaySpec: null,
              complianceReport: null,
              providerCode: 'LOCAL_STUB',
            },
          ],
        })
      ),
      http.get(`${brandBase}/creative-items/cnt-1/revisions`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: [
            {
              id: 'rev-c1',
              organizationId: 'org-1',
              campaignId: 'camp-1',
              creativeItemId: 'cnt-1',
              revisionNo: 1,
              parentRevisionNo: null,
              changeSummary: 'Generated caption',
              status: 'SUCCEEDED',
              promptSnapshot: null,
              textPayload: { body: 'Vietnamese Tet Skincare Offer' },
              assetId: null,
              assetVersionNo: null,
              assetSha256Checksum: null,
              overlaySpec: null,
              complianceReport: null,
              providerCode: 'LOCAL_STUB',
            },
          ],
        })
      ),
      http.get(`${brandBase}/assets/:assetId/download-url`, ({ params }) =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            assetId: String(params.assetId),
            versionNo: 1,
            contentType: 'image/png',
            sizeBytes: 2048,
            downloadUrl: `https://s3.local/${params.assetId}`,
            expiresInSeconds: 300,
          },
        })
      ),
      http.post(`${brandBase}/campaigns/camp-1/content/estimate-cost`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            estimatedCredits: 8,
            estimatedCostMicroUsd: 8000,
            campaignWithinCap: true,
            organizationCreditLimit: 1000,
          },
        })
      ),
      http.post(`${brandBase}/campaigns/camp-1/content/generate`, ({ request }) => {
        capturedContentIdem = request.headers.get('idempotency-key');
        return HttpResponse.json(
          {
            success: true,
            code: 202,
            errorCode: null,
            message: 'Queued',
            traceId: null,
            timestamp: new Date().toISOString(),
            result: {
              item: {
                id: 'cnt-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                campaignId: 'camp-1',
                conceptId: null,
                templateId: null,
                batchRunId: null,
                parentItemId: null,
                parentRevisionNo: null,
                variationType: null,
                studioType: 'CONTENT',
                formatType: 'CAPTION',
                channel: 'FACEBOOK',
                aspectRatio: null,
                status: 'DRAFT_READY',
                currentRevisionNo: 1,
                approvedRevisionNo: null,
                idempotencyKey: capturedContentIdem,
                lockVersion: 1,
                createdBy: 'usr-1',
                createdAt: '2026-12-06T00:00:00Z',
                updatedAt: '2026-12-06T00:00:00Z',
              },
              reservationId: 'res-1',
              jobId: 'job-c1',
              deduplicated: false,
            },
          },
          { status: 202 }
        );
      }),
      http.post(`${brandBase}/creative-items/img-1/images/apply-typography`, async ({ request }) => {
        const body = (await request.json()) as { text: string };
        capturedTypoText = body.text;
        return HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            id: 'rev-2',
            organizationId: 'org-1',
            campaignId: 'camp-1',
            creativeItemId: 'img-1',
            revisionNo: 2,
            parentRevisionNo: 1,
            changeSummary: 'Typography applied',
            status: 'SUCCEEDED',
            promptSnapshot: null,
            textPayload: null,
            assetId: 'asset-2',
            assetVersionNo: 2,
            assetSha256Checksum: null,
            overlaySpec: { text: body.text },
            complianceReport: null,
            providerCode: 'JAVA2D',
          },
        });
      })
    );

    renderWithProviders(<CampaignStudioPageView campaignId="camp-1" />, { locale: 'en' });

    await waitFor(() => {
      expect(screen.getByText('v1')).toBeInTheDocument();
    });

    // Apply Vietnamese Typography on img-1
    await user.click(screen.getByRole('button', { name: 'Add Text to Image' }));
    await user.type(
      screen.getByPlaceholderText('Tet 2026 Offer · 20% Off'),
      'Ưu đãi Tết 2026'
    );
    await user.click(screen.getByRole('button', { name: 'Apply Text to Image' }));

    await waitFor(() => {
      expect(capturedTypoText).toBe('Ưu đãi Tết 2026');
    });

    // Open 30-second Create New Post modal -> choose Text Post Only -> verify CostPill -> submit with Idempotency-Key
    await user.click(screen.getByRole('button', { name: /Create New Post/i }));
    await user.click(screen.getByRole('button', { name: /Text Post Only/i }));
    await waitFor(() => {
      expect(screen.getByText('About 8 credits')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Create Now' }));
    await waitFor(() => {
      expect(capturedContentIdem).toBeTruthy();
    });
  });

  it('approves the newest revision from descending list and hides approve button once approved', async () => {
    const user = userEvent.setup();
    seedContext();

    let approvedRevisionNo: number | null = null;
    const brandBase = `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1`;

    server.use(
      http.get(`${brandBase}/campaigns/camp-1/workspace`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            campaign: {
              id: 'camp-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              name: 'Tet 2026',
              status: 'ACTIVE',
              brandBrainVersionId: 'ver-1',
              campaignCreditCap: 300,
              reservedCredits: 0,
              spentCredits: 10,
              overageCredits: 0,
              lockVersion: 1,
              createdBy: 'usr-1',
              createdAt: '2026-12-06T00:00:00Z',
              updatedAt: '2026-12-06T00:00:00Z',
            },
            briefs: [],
            strategies: [],
            concepts: [],
            reservations: [],
            creativeItems: [
              {
                id: 'cnt-tiktok',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                campaignId: 'camp-1',
                conceptId: null,
                templateId: null,
                batchRunId: null,
                parentItemId: null,
                parentRevisionNo: null,
                variationType: null,
                studioType: 'CONTENT',
                formatType: 'CAPTION',
                channel: 'TIKTOK',
                aspectRatio: null,
                status: approvedRevisionNo ? 'APPROVED' : 'READY',
                currentRevisionNo: 2,
                approvedRevisionNo,
                idempotencyKey: null,
                lockVersion: approvedRevisionNo ? 2 : 1,
                createdBy: 'usr-1',
                createdAt: '2026-12-06T00:00:00Z',
                updatedAt: '2026-12-06T00:00:00Z',
              },
            ],
          },
        })
      ),
      http.get(`${brandBase}/creative-items/cnt-tiktok/revisions`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: [
            {
              id: 'rev-2',
              organizationId: 'org-1',
              campaignId: 'camp-1',
              creativeItemId: 'cnt-tiktok',
              revisionNo: 2,
              parentRevisionNo: 1,
              changeSummary: 'Regenerated',
              status: 'READY',
              promptSnapshot: null,
              textPayload: { body: 'Newest TikTok copy' },
              assetId: null,
              assetVersionNo: null,
              assetSha256Checksum: null,
              overlaySpec: null,
              complianceReport: null,
              providerCode: 'LOCAL_STUB',
            },
            {
              id: 'rev-1',
              organizationId: 'org-1',
              campaignId: 'camp-1',
              creativeItemId: 'cnt-tiktok',
              revisionNo: 1,
              parentRevisionNo: null,
              changeSummary: 'Initial',
              status: 'READY',
              promptSnapshot: null,
              textPayload: { body: 'Older TikTok copy' },
              assetId: null,
              assetVersionNo: null,
              assetSha256Checksum: null,
              overlaySpec: null,
              complianceReport: null,
              providerCode: 'LOCAL_STUB',
            },
          ],
        })
      ),
      http.post(`${brandBase}/creative-items/cnt-tiktok/approve`, async ({ request }) => {
        const body = (await request.json()) as { revisionNo: number };
        approvedRevisionNo = body.revisionNo;
        return HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'Approved',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            id: 'cnt-tiktok',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            campaignId: 'camp-1',
            conceptId: null,
            templateId: null,
            batchRunId: null,
            parentItemId: null,
            parentRevisionNo: null,
            variationType: null,
            studioType: 'CONTENT',
            formatType: 'CAPTION',
            channel: 'TIKTOK',
            aspectRatio: null,
            status: 'APPROVED',
            currentRevisionNo: 2,
            approvedRevisionNo: 2,
            idempotencyKey: null,
            lockVersion: 2,
            createdBy: 'usr-1',
            createdAt: '2026-12-06T00:00:00Z',
            updatedAt: '2026-12-06T00:00:00Z',
          },
        });
      })
    );

    renderWithProviders(<CampaignStudioPageView campaignId="camp-1" />, { locale: 'en' });

    await waitFor(() => {
      expect(screen.getAllByTestId('post-preview-tiktok').length).toBeGreaterThan(0);
    });

    await user.click(screen.getByRole('button', { name: 'Approve' }));

    await waitFor(() => {
      expect(approvedRevisionNo).toBe(2);
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Schedule on TikTok/i })).toBeInTheDocument();
    });
  });

  it('supports inline text editing, attaching library media, and deleting a variant', async () => {
    const user = userEvent.setup();
    seedContext();

    let savedBody: string | null = null;
    let attachedAssetId: string | null = null;
    let deletedItemId: string | null = null;
    const brandBase = `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1`;

    server.use(
      http.get(`${brandBase}/campaigns/camp-1/workspace`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            campaign: {
              id: 'camp-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              name: 'Tet 2026',
              status: 'ACTIVE',
              brandBrainVersionId: 'ver-1',
              campaignCreditCap: 300,
              reservedCredits: 0,
              spentCredits: 10,
              overageCredits: 0,
              lockVersion: 1,
              createdBy: 'usr-1',
              createdAt: '2026-12-06T00:00:00Z',
              updatedAt: '2026-12-06T00:00:00Z',
            },
            briefs: [],
            strategies: [],
            concepts: [],
            reservations: [],
            creativeItems: [
              {
                id: 'cnt-edit',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                campaignId: 'camp-1',
                conceptId: null,
                templateId: null,
                batchRunId: null,
                parentItemId: null,
                parentRevisionNo: null,
                variationType: null,
                studioType: 'CONTENT',
                formatType: 'CAPTION',
                channel: 'FACEBOOK',
                aspectRatio: null,
                status: 'READY',
                currentRevisionNo: 1,
                approvedRevisionNo: null,
                idempotencyKey: null,
                lockVersion: 1,
                createdBy: 'usr-1',
                createdAt: '2026-12-06T00:00:00Z',
                updatedAt: '2026-12-06T00:00:00Z',
              },
            ],
          },
        })
      ),
      http.get(`${brandBase}/creative-items/cnt-edit/revisions`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: [
            {
              id: 'rev-1',
              organizationId: 'org-1',
              campaignId: 'camp-1',
              creativeItemId: 'cnt-edit',
              revisionNo: 1,
              parentRevisionNo: null,
              changeSummary: 'Initial',
              status: 'READY',
              promptSnapshot: null,
              textPayload: { body: 'Original Facebook copy' },
              assetId: null,
              assetVersionNo: null,
              assetSha256Checksum: null,
              overlaySpec: null,
              complianceReport: null,
              providerCode: 'LOCAL_STUB',
            },
          ],
        })
      ),
      http.get(`${brandBase}/assets`, () =>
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
                id: 'asset-lib-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                folderId: null,
                title: 'Product Hero Shot',
                assetType: 'IMAGE',
                status: 'ACTIVE',
                sourceType: 'UPLOADED',
                provenance: null,
                rights: null,
                tags: [],
                metadata: null,
                currentVersionNo: 1,
                createdBy: 'usr-1',
                createdAt: '2026-12-06T00:00:00Z',
                updatedAt: '2026-12-06T00:00:00Z',
              },
            ],
            page: 0,
            size: 24,
            totalElements: 1,
            totalPages: 1,
            first: true,
            last: true,
          },
        })
      ),
      http.post(`${brandBase}/creative-items/cnt-edit/revisions`, async ({ request }) => {
        const body = (await request.json()) as {
          textPayload?: { body?: string };
          assetId?: string;
        };
        if (body.textPayload?.body) savedBody = body.textPayload.body;
        if (body.assetId) attachedAssetId = body.assetId;
        return HttpResponse.json(
          {
            success: true,
            code: 201,
            errorCode: null,
            message: 'Created',
            traceId: null,
            timestamp: new Date().toISOString(),
            result: {
              id: 'rev-2',
              organizationId: 'org-1',
              campaignId: 'camp-1',
              creativeItemId: 'cnt-edit',
              revisionNo: 2,
              parentRevisionNo: 1,
              changeSummary: 'Updated',
              status: 'READY',
              promptSnapshot: null,
              textPayload: { body: savedBody ?? 'Original Facebook copy' },
              assetId: attachedAssetId,
              assetVersionNo: attachedAssetId ? 1 : null,
              assetSha256Checksum: null,
              overlaySpec: null,
              complianceReport: null,
              providerCode: 'LOCAL_STUB',
            },
          },
          { status: 201 }
        );
      }),
      http.delete(`${brandBase}/creative-items/cnt-edit`, () => {
        deletedItemId = 'cnt-edit';
        return HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'Deleted',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            id: 'cnt-edit',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            campaignId: 'camp-1',
            conceptId: null,
            templateId: null,
            batchRunId: null,
            parentItemId: null,
            parentRevisionNo: null,
            variationType: null,
            studioType: 'CONTENT',
            formatType: 'CAPTION',
            channel: 'FACEBOOK',
            aspectRatio: null,
            status: 'ARCHIVED',
            currentRevisionNo: 2,
            approvedRevisionNo: null,
            idempotencyKey: null,
            lockVersion: 2,
            createdBy: 'usr-1',
            createdAt: '2026-12-06T00:00:00Z',
            updatedAt: '2026-12-06T00:00:00Z',
          },
        });
      })
    );

    renderWithProviders(<CampaignStudioPageView campaignId="camp-1" />, { locale: 'en' });

    await waitFor(() => {
      expect(screen.getByLabelText('Post Copy (edit directly)')).toHaveValue('Original Facebook copy');
    });

    // 1. Direct inline edit (no separate Edit button needed)
    const editBox = screen.getByLabelText('Post Copy (edit directly)');
    await user.clear(editBox);
    await user.type(editBox, 'Edited Facebook copy');
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(savedBody).toBe('Edited Facebook copy');
    });

    // 2. Attach media from Library
    await user.click(screen.getByRole('button', { name: 'Add from Library' }));
    await waitFor(() => {
      expect(screen.getByText('Product Hero Shot')).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: 'Attach' }));

    await waitFor(() => {
      expect(attachedAssetId).toBe('asset-lib-1');
    });

    // 3. Delete variant from sidebar
    await user.click(screen.getByRole('button', { name: 'Delete variant' }));
    await user.click(screen.getByRole('button', { name: 'Confirm Delete' }));

    await waitFor(() => {
      expect(deletedItemId).toBe('cnt-edit');
    });
  });

  it('auto-runs QC and submits for approval directly from Studio', async () => {
    const user = userEvent.setup();
    seedContext();

    let qcTriggered = false;
    let submittedRev: number | null = null;

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/campaigns/camp-1/workspace`, () =>
        okEnvelope({
          campaign: {
            id: 'camp-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            name: 'Holiday Launch',
            status: 'ACTIVE',
            brandBrainVersionId: 'bbv-1',
            createdBy: 'usr-1',
            createdAt: '2026-12-06T00:00:00Z',
            updatedAt: '2026-12-06T00:00:00Z',
          },
          brief: null,
          strategies: [],
          concepts: [],
          creativeItems: [
            {
              id: 'cnt-submit-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              campaignId: 'camp-1',
              conceptId: null,
              templateId: null,
              batchRunId: null,
              parentItemId: null,
              parentRevisionNo: null,
              variationType: null,
              studioType: 'CONTENT',
              formatType: 'CAPTION',
              channel: 'FACEBOOK',
              aspectRatio: '1:1',
              title: 'Tet Promo',
              status: submittedRev ? 'IN_REVIEW' : 'READY',
              currentRevisionNo: 1,
              approvedRevisionNo: null,
              idempotencyKey: null,
              lockVersion: 1,
              createdBy: 'usr-1',
              createdAt: '2026-12-06T00:00:00Z',
              updatedAt: '2026-12-06T00:00:00Z',
            },
          ],
        })
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/cnt-submit-1/revisions`, () =>
        okEnvelope([
          {
            id: 'rev-sub-1',
            organizationId: 'org-1',
            campaignId: 'camp-1',
            creativeItemId: 'cnt-submit-1',
            revisionNo: 1,
            parentRevisionNo: null,
            changeSummary: null,
            status: 'READY',
            promptSnapshot: {},
            textPayload: { body: 'Submit directly from Studio' },
            assetId: null,
            assetVersionNo: null,
            assetSha256Checksum: null,
            overlaySpec: {},
            complianceReport: {},
            providerCode: 'MOCK',
            modelCode: 'mock',
            costMicroUsd: 0,
            createdBy: 'usr-1',
            createdAt: '2026-12-06T00:00:00Z',
          },
        ])
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/assets`, () =>
        okEnvelope({
          content: [],
          page: 0,
          size: 40,
          totalElements: 0,
          totalPages: 0,
          first: true,
          last: true,
        })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/cnt-submit-1/revisions/1/qc-runs`,
        () => {
          qcTriggered = true;
          return okEnvelope({
            run: { id: 'qc-1', status: 'PASSED' },
            findings: [],
          });
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/cnt-submit-1/submit-for-approval`,
        async ({ request }) => {
          const body = (await request.json()) as { revisionNo: number };
          if (!qcTriggered) {
            return HttpResponse.json(
              {
                success: false,
                code: 409,
                errorCode: 'CONFLICT',
                message: 'QC run is required before submitting for approval',
                traceId: null,
                timestamp: new Date().toISOString(),
                result: null,
              },
              { status: 409 }
            );
          }
          submittedRev = body.revisionNo;
          return okEnvelope({
            instance: { id: 'inst-1', status: 'IN_PROGRESS', revisionNo: 1 },
            steps: [],
          }, 201);
        }
      )
    );

    renderWithProviders(<CampaignStudioPageView campaignId="camp-1" />, { locale: 'en' });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Submit for Approval' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Submit for Approval' }));

    await waitFor(() => {
      expect(qcTriggered).toBe(true);
      expect(submittedRev).toBe(1);
    });
    await waitFor(() => {
      expect(
        screen.getByText('Waiting for approval (sent to Telegram & Approvals Inbox)')
      ).toBeInTheDocument();
    });
  });
});
