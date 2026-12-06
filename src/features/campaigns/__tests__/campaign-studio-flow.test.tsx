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

    await user.click(screen.getByRole('button', { name: 'Use as Campaign' }));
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
      expect(screen.getByText('Revision #1 · SUCCEEDED')).toBeInTheDocument();
    });

    // Apply Vietnamese Typography on img-1
    await user.click(screen.getByRole('button', { name: 'Vietnamese Typography' }));
    await user.type(
      screen.getByPlaceholderText('Tet 2026 Offer · 20% Off'),
      'Ưu đãi Tết 2026'
    );
    await user.click(screen.getByRole('button', { name: 'Apply Typography' }));

    await waitFor(() => {
      expect(capturedTypoText).toBe('Ưu đãi Tết 2026');
    });

    // Estimate & Generate Content
    await user.click(screen.getByRole('button', { name: 'Estimate Credits' }));
    await waitFor(() => {
      expect(screen.getByText('~8 credits')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Generate Content' }));
    await waitFor(() => {
      expect(capturedContentIdem).toBeTruthy();
    });
  });
});
