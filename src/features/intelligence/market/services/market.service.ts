import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  BenchmarkConsentView,
  BenchmarkSnapshot,
  CompetitorProfile,
  MarketConvertToBriefResult,
  MarketOpportunity,
  MarketReport,
  MarketTrendSignal,
  MarketWatchlist,
} from '../types/market.types';

export const marketService = {
  async listWatchlists(scope: BrandScope, page = 0, size = 20): Promise<PageResponse<MarketWatchlist>> {
    const res = await apiClient.get<PageResponse<MarketWatchlist>>(
      API_ENDPOINTS.MARKET.WATCHLISTS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async createWatchlist(
    scope: BrandScope,
    payload: { name: string; industry: string; keywords: string[]; region?: string }
  ): Promise<MarketWatchlist> {
    const res = await apiClient.post<MarketWatchlist>(
      API_ENDPOINTS.MARKET.WATCHLISTS(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async listTrends(scope: BrandScope, page = 0, size = 20): Promise<PageResponse<MarketTrendSignal>> {
    const res = await apiClient.get<PageResponse<MarketTrendSignal>>(
      API_ENDPOINTS.MARKET.TRENDS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async syncTrends(scope: BrandScope): Promise<unknown> {
    const res = await apiClient.post(
      API_ENDPOINTS.MARKET.TRENDS_SYNC(scope.orgId, scope.workspaceId, scope.brandId),
      {}
    );
    return res.data;
  },

  async listCompetitors(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<CompetitorProfile>> {
    const res = await apiClient.get<PageResponse<CompetitorProfile>>(
      API_ENDPOINTS.MARKET.COMPETITORS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async createCompetitor(
    scope: BrandScope,
    payload: { name: string; industry: string; websiteUrl?: string; region?: string }
  ): Promise<CompetitorProfile> {
    const res = await apiClient.post<CompetitorProfile>(
      API_ENDPOINTS.MARKET.COMPETITORS(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async triggerCompetitorAction(
    scope: BrandScope,
    compId: string,
    action: 'pause' | 'resume' | 'monitor'
  ): Promise<unknown> {
    const res = await apiClient.post(
      API_ENDPOINTS.MARKET.COMPETITOR_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        compId,
        action
      )
    );
    return res.data;
  },

  async getBenchmarkConsent(orgId: string): Promise<BenchmarkConsentView> {
    const res = await apiClient.get<BenchmarkConsentView>(
      API_ENDPOINTS.MARKET.BENCHMARK_CONSENT(orgId)
    );
    return res.data;
  },

  async updateBenchmarkConsent(
    orgId: string,
    consented: boolean,
    consentScope = 'INDUSTRY_ANONYMIZED'
  ): Promise<BenchmarkConsentView> {
    const res = await apiClient.put<BenchmarkConsentView>(
      API_ENDPOINTS.MARKET.BENCHMARK_CONSENT(orgId),
      { consented, consentScope }
    );
    return res.data;
  },

  async listBenchmarks(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<BenchmarkSnapshot>> {
    const res = await apiClient.get<PageResponse<BenchmarkSnapshot>>(
      API_ENDPOINTS.MARKET.BENCHMARKS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async computeBenchmark(
    scope: BrandScope,
    payload: { tier?: string; category?: string; industry?: string; region?: string; channel?: string }
  ): Promise<BenchmarkSnapshot> {
    const res = await apiClient.post<BenchmarkSnapshot>(
      API_ENDPOINTS.MARKET.BENCHMARKS_COMPUTE(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async listOpportunities(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<MarketOpportunity>> {
    const res = await apiClient.get<PageResponse<MarketOpportunity>>(
      API_ENDPOINTS.MARKET.OPPORTUNITIES(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async detectOpportunities(scope: BrandScope): Promise<unknown> {
    const res = await apiClient.post(
      API_ENDPOINTS.MARKET.OPPORTUNITIES_DETECT(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async convertToBrief(
    scope: BrandScope,
    oppId: string,
    payload: { newCampaignName?: string; acknowledgeStaleEvidence?: boolean }
  ): Promise<MarketConvertToBriefResult> {
    const res = await apiClient.post<MarketConvertToBriefResult>(
      API_ENDPOINTS.MARKET.OPPORTUNITY_CONVERT(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        oppId
      ),
      payload
    );
    return res.data;
  },

  async listReports(scope: BrandScope, page = 0, size = 20): Promise<PageResponse<MarketReport>> {
    const res = await apiClient.get<PageResponse<MarketReport>>(
      API_ENDPOINTS.MARKET.REPORTS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async generateReport(
    scope: BrandScope,
    payload: { reportType?: string; title?: string }
  ): Promise<unknown> {
    const res = await apiClient.post(
      API_ENDPOINTS.MARKET.REPORTS_GENERATE(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },
};
