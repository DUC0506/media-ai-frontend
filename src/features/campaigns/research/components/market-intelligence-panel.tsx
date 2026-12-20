'use client';

import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { campaignResearchService } from '../services/research.service';
import type {
  DeepResearchEstimate,
  GroundedInsightView,
  HandoffContentFormat,
  MarketPlatform,
  MarketResearchCandidate,
  MarketResearchQuery,
  MarketingPlaybook,
  ProviderBudgetSummary,
  ResearchAdaptation,
  ResearchContentAngle,
  ResearchContentHandoff,
  ResearchMode,
} from '../types/research.types';

interface MarketIntelligencePanelProps {
  scope: BrandScope;
  campaignId: string;
  mode: ResearchMode;
  locale: string;
  onEvidenceUpdated?: () => void;
}

export function MarketIntelligencePanel({
  scope,
  campaignId,
  mode,
  locale,
  onEvidenceUpdated,
}: MarketIntelligencePanelProps) {
  const isEn = locale === 'en';
  const [objective, setObjective] = React.useState(
    'Tìm các xu hướng skincare dành cho da dầu đang được người trẻ Trung Quốc quan tâm'
  );
  const [platforms, setPlatforms] = React.useState<MarketPlatform[]>(['DOUYIN', 'REDNOTE']);
  const [queries, setQueries] = React.useState<MarketResearchQuery[]>([]);
  const [candidates, setCandidates] = React.useState<MarketResearchCandidate[]>([]);
  const [budget, setBudget] = React.useState<ProviderBudgetSummary | null>(null);
  const [estimate, setEstimate] = React.useState<DeepResearchEstimate | null>(null);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [groundedInsights, setGroundedInsights] = React.useState<GroundedInsightView[]>([]);
  const [adaptations, setAdaptations] = React.useState<ResearchAdaptation[]>([]);
  const [angles, setAngles] = React.useState<ResearchContentAngle[]>([]);
  const [handoffs, setHandoffs] = React.useState<ResearchContentHandoff[]>([]);
  const [playbooks, setPlaybooks] = React.useState<MarketingPlaybook[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const togglePlatform = (p: MarketPlatform) => {
    setPlatforms((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]
    );
  };

  const refreshBudgetAndCandidates = async () => {
    try {
      const [b, c, pb] = await Promise.all([
        campaignResearchService.getMarketBudget(scope, campaignId),
        campaignResearchService.listMarketCandidates(scope, campaignId),
        campaignResearchService.listPlaybooks(scope, campaignId),
      ]);
      setBudget(b);
      setCandidates(c);
      setPlaybooks(pb);
    } catch {
      // Fail quietly if market-intel endpoints are disabled in current env
    }
  };

  React.useEffect(() => {
    let cancelled = false;
    Promise.all([
      campaignResearchService.getMarketBudget(scope, campaignId),
      campaignResearchService.listMarketCandidates(scope, campaignId),
      campaignResearchService.listPlaybooks(scope, campaignId),
    ])
      .then(([b, c, pb]) => {
        if (!cancelled) {
          setBudget(b);
          setCandidates(c);
          setPlaybooks(pb);
        }
      })
      .catch(() => {
        // Fail quietly if market-intel endpoints are disabled in current env
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope.orgId, scope.workspaceId, scope.brandId, campaignId]);

  const handlePlanQueries = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const planned = await campaignResearchService.planMarketQueries(scope, campaignId, {
        vietnameseObjective: objective,
        productCategory: 'skincare',
        sourceMarket: 'CN',
        targetMarket: 'VN',
        platforms,
        mode,
      });
      setQueries(planned);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to plan queries');
    } finally {
      setBusy(false);
    }
  };

  const handleApproveAndDiscover = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await campaignResearchService.approveMarketQueries(
        scope,
        campaignId,
        queries.map((q) => ({ queryId: q.id, editedChineseQuery: q.chineseQuery }))
      );
      await campaignResearchService.discoverMarketCandidates(scope, campaignId);
      await refreshBudgetAndCandidates();
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Discovery failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSelectCandidate = async (candidateId: string, selected: boolean) => {
    setBusy(true);
    try {
      await campaignResearchService.updateCandidateStatus(
        scope,
        campaignId,
        candidateId,
        selected ? 'SELECTED' : 'REJECTED'
      );
      await refreshBudgetAndCandidates();
    } finally {
      setBusy(false);
    }
  };

  const handleEstimateDeep = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const selectedIds = candidates.filter((c) => c.status === 'SELECTED').map((c) => c.id);
      const est = await campaignResearchService.estimateDeepResearch(scope, campaignId, {
        candidateIds: selectedIds,
        mode,
        includeComments: mode === 'DEEP',
      });
      setEstimate(est);
      setConfirmOpen(true);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Estimate failed');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDeep = async () => {
    if (!estimate) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await campaignResearchService.confirmDeepResearch(scope, campaignId, {
        candidateIds: estimate.candidateIds,
        mode,
        includeComments: mode === 'DEEP',
        expectedSelectionHash: estimate.selectionHash,
        expectedEstimateVersion: estimate.estimateVersion,
      });
      setConfirmOpen(false);
      await refreshBudgetAndCandidates();
      onEvidenceUpdated?.();
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Deep research execution failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSynthesizeGrounded = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await campaignResearchService.synthesizeGroundedInsights(scope, campaignId);
      setGroundedInsights(res);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Grounded synthesis failed');
    } finally {
      setBusy(false);
    }
  };

  const handleAdapt = async (insightId: string) => {
    setBusy(true);
    try {
      const res = await campaignResearchService.adaptInsight(scope, campaignId, insightId);
      setAdaptations((prev) => [res, ...prev]);
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateAngles = async (insightId: string) => {
    setBusy(true);
    try {
      const res = await campaignResearchService.generateAngles(scope, campaignId, insightId);
      setAngles(res);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateHandoff = async (angleId: string, format: HandoffContentFormat) => {
    setBusy(true);
    try {
      const res = await campaignResearchService.createDraftHandoff(scope, campaignId, angleId, format);
      setHandoffs((prev) => [res, ...prev]);
    } finally {
      setBusy(false);
    }
  };

  const selectedCount = candidates.filter((c) => c.status === 'SELECTED').length;

  return (
    <Card className="border-[var(--border-subtle)]">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">
              {isEn
                ? 'Market Intelligence (Douyin & RedNote)'
                : 'Trí tuệ Thị trường Đa nguồn (Douyin & RedNote)'}
            </CardTitle>
            <CardDescription>
              {isEn
                ? 'Discover → Screen → Cost-gated Deep Research → Vietnam Adaptation → Draft Strategy'
                : 'Khám phá → Sàng lọc → Nghiên cứu sâu có kiểm soát chi phí → Thích nghi Việt Nam → Chiến lược nháp'}
            </CardDescription>
          </div>
          {budget && (
            <Badge variant={budget.globalAlertThresholdReached ? 'warning' : 'default'}>
              {isEn ? 'Remaining Budget:' : 'Ngân sách còn lại:'} $
              {(budget.globalAvailableMicroUsd / 1_000_000).toFixed(3)} / $
              {(budget.globalCapMicroUsd / 1_000_000).toFixed(2)}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4 text-xs">
        {errorMsg && (
          <div className="rounded-[10px] border border-red-300 bg-red-50 px-3 py-2 text-red-700">
            {errorMsg}
          </div>
        )}

        {/* 1. Vietnamese Objective & Platform Selection */}
        <div className="space-y-2">
          <label className="font-semibold">
            {isEn ? 'Vietnamese Research Objective' : 'Mục tiêu nghiên cứu (Tiếng Việt)'}
          </label>
          <Input value={objective} onChange={(e) => setObjective(e.target.value)} />
          <div className="flex flex-wrap items-center gap-2">
            {(['DOUYIN', 'REDNOTE'] as MarketPlatform[]).map((p) => (
              <Button
                key={p}
                type="button"
                size="sm"
                variant={platforms.includes(p) ? 'primary' : 'soft'}
                onClick={() => togglePlatform(p)}
              >
                {p === 'DOUYIN' ? 'Douyin (Trend & Creative)' : 'RedNote (Consumer & Product)'}
              </Button>
            ))}
            <Button type="button" size="sm" variant="primary" disabled={busy} onClick={() => void handlePlanQueries()}>
              {isEn ? '1. Plan Chinese Queries' : '1. Lập kế hoạch truy vấn Trung Quốc'}
            </Button>
          </div>
        </div>

        {/* 2. Editable Query Preview */}
        {queries.length > 0 && (
          <div className="space-y-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <p className="font-semibold">
              {isEn ? 'Planned Queries (Editable)' : 'Truy vấn đề xuất (Có thể chỉnh sửa)'}
            </p>
            {queries.map((q) => (
              <div key={q.id} className="space-y-1 border-b border-[var(--border-subtle)] pb-2 last:border-b-0">
                <div className="flex items-center justify-between">
                  <Badge variant="default">{q.platform}</Badge>
                  <span className="text-[11px] text-[var(--text-muted)]">{q.vietnameseExplanation}</span>
                </div>
                <Input
                  value={q.chineseQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    setQueries((prev) =>
                      prev.map((item) => (item.id === q.id ? { ...item, chineseQuery: val } : item))
                    );
                  }}
                />
              </div>
            ))}
            <Button type="button" size="sm" variant="primary" disabled={busy} onClick={() => void handleApproveAndDiscover()}>
              {isEn ? '2. Approve & Discover Candidates' : '2. Duyệt & Khám phá ứng viên'}
            </Button>
          </div>
        )}

        {/* 3. Candidate Selection */}
        {candidates.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-semibold">
                {isEn ? `Discovery Candidates (${candidates.length})` : `Ứng viên khám phá (${candidates.length})`}
              </p>
              <Button
                type="button"
                size="sm"
                variant="primary"
                disabled={busy || selectedCount === 0}
                onClick={() => void handleEstimateDeep()}
              >
                {isEn
                  ? `3. Estimate Deep Research (${selectedCount})`
                  : `3. Ước tính chi phí nghiên cứu sâu (${selectedCount})`}
              </Button>
            </div>
            <div className="space-y-2">
              {candidates.map((c) => (
                <div
                  key={c.id}
                  className="flex items-start justify-between gap-3 rounded-[10px] border border-[var(--border-subtle)] p-2.5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="default">{c.platform}</Badge>
                      <Badge variant={c.status === 'SELECTED' ? 'success' : 'default'}>{c.status}</Badge>
                      <span className="font-semibold">{c.title ?? c.externalContentId}</span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">{c.contentExcerpt}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isEn ? 'Relevance:' : 'Độ phù hợp:'} {(c.relevanceScore * 100).toFixed(0)}% ·{' '}
                      {c.relevanceExplanation}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant={c.status === 'SELECTED' ? 'primary' : 'soft'}
                      onClick={() => void handleSelectCandidate(c.id, c.status !== 'SELECTED')}
                    >
                      {c.status === 'SELECTED' ? (isEn ? 'Selected' : 'Đã chọn') : isEn ? 'Select' : 'Chọn'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Grounded Insights, Adaptation & Draft Content Handoff */}
        <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3">
          <Button type="button" size="sm" variant="soft" disabled={busy} onClick={() => void handleSynthesizeGrounded()}>
            {isEn ? '4. Synthesize Grounded Insights' : '4. Tổng hợp Insight có bằng chứng'}
          </Button>
        </div>

        {groundedInsights.map((g) => (
          <div key={g.insight.id} className="space-y-2 rounded-[10px] border border-[var(--border-subtle)] p-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold">{g.insight.title}</span>
              <Badge variant="default">{g.lifecycleStatus}</Badge>
            </div>
            <p><strong>{isEn ? 'Observed Fact:' : 'Sự thật quan sát:'}</strong> {g.observedFact}</p>
            <p><strong>{isEn ? 'AI Interpretation:' : 'Diễn giải AI:'}</strong> {g.aiInterpretation}</p>
            <p><strong>{isEn ? 'Vietnam Hypothesis:' : 'Giả thuyết Việt Nam:'}</strong> {g.marketingHypothesis}</p>
            <p className="text-[11px] text-[var(--text-muted)]">
              <strong>{isEn ? 'Limitations:' : 'Giới hạn:'}</strong> {g.limitations}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="soft" onClick={() => void handleAdapt(g.insight.id)}>
                {isEn ? 'Adapt for Vietnam' : 'Thích nghi thị trường Việt Nam'}
              </Button>
              <Button type="button" size="sm" variant="soft" onClick={() => void handleGenerateAngles(g.insight.id)}>
                {isEn ? 'Generate Content Angles' : 'Tạo góc nội dung'}
              </Button>
            </div>
          </div>
        ))}

        {adaptations.map((a) => (
          <div key={a.id} className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">
                {a.sourceMarket} → {a.targetMarket}: {a.adaptedProposition}
              </span>
              <Badge variant={a.validationStatus === 'VALIDATED' ? 'success' : 'warning'}>
                {a.validationStatus}
              </Badge>
            </div>
          </div>
        ))}

        {angles.map((ang) => (
          <div key={ang.id} className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2.5">
            <div>
              <p className="font-semibold">{ang.title}</p>
              <p className="text-[11px] text-[var(--text-muted)]">{ang.coreMessage}</p>
            </div>
            <div className="flex gap-1">
              <Button type="button" size="sm" variant="soft" onClick={() => void handleCreateHandoff(ang.id, 'CAROUSEL')}>
                {isEn ? 'Draft Carousel' : 'Tạo nháp Carousel'}
              </Button>
            </div>
          </div>
        ))}

        {handoffs.map((h) => (
          <div key={h.id} className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
            <div className="flex items-center gap-2">
              <Badge variant="default">{h.status}</Badge>
              <Badge variant="default">{h.contentFormat}</Badge>
              <span className="font-semibold">{h.conceptTitle}</span>
            </div>
            {h.videoIdeaReference && (
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                {String(h.videoIdeaReference.label ?? 'Reference only — not produced')}
              </p>
            )}
          </div>
        ))}

        {playbooks.length > 0 && (
          <div className="space-y-1 border-t border-[var(--border-subtle)] pt-2">
            <p className="font-semibold">{isEn ? 'Marketing Playbooks' : 'Marketing Playbook'}</p>
            {playbooks.map((pb) => (
              <div key={pb.id} className="flex items-center justify-between rounded border border-[var(--border-subtle)] p-2">
                <span>{pb.title}</span>
                <Badge variant={pb.provenanceTier === 'VALIDATED_LEARNING' ? 'success' : 'warning'}>
                  {pb.provenanceTier}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {/* Cost Confirmation Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogHeader>
          <DialogTitle>{isEn ? 'Confirm Deep Research Cost' : 'Xác nhận chi phí Nghiên cứu sâu'}</DialogTitle>
          <DialogDescription>
            {isEn
              ? 'Paid provider calls require explicit confirmation bound to your current selection.'
              : 'Mỗi yêu cầu thu thập chi tiết có phí cần xác nhận rõ ràng trước khi thực hiện.'}
          </DialogDescription>
        </DialogHeader>
        {estimate && (
          <div className="mt-3 space-y-1.5 text-xs">
            <p><strong>Provider:</strong> {estimate.providerCode}</p>
            <p><strong>Endpoints:</strong> {estimate.plannedEndpoints.join(', ')}</p>
            <p><strong>Cached Hits (Free):</strong> {estimate.cachedItemCount} · <strong>Billable Calls:</strong> {estimate.billableCallCount}</p>
            <p><strong>Estimated Cost:</strong> ${(estimate.estimatedProviderMicroUsd / 1_000_000).toFixed(4)} USD</p>
            <p><strong>Global Available Budget:</strong> ${(estimate.globalAvailableMicroUsd / 1_000_000).toFixed(4)} USD</p>
          </div>
        )}
        <DialogFooter className="mt-4">
          <Button type="button" variant="soft" onClick={() => setConfirmOpen(false)}>
            {isEn ? 'Cancel' : 'Hủy'}
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={busy || !estimate?.withinBudget}
            onClick={() => void handleConfirmDeep()}
          >
            {isEn ? 'Confirm & Collect Details' : 'Xác nhận & Thu thập chi tiết'}
          </Button>
        </DialogFooter>
      </Dialog>
    </Card>
  );
}
