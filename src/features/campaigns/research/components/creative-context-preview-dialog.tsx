'use client';

import * as React from 'react';
import { AlertTriangle, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { ApiError } from '@/lib/api/api-error';
import { notify } from '@/stores/notification.store';
import { campaignResearchService } from '../services/research.service';
import type { CreativeContextPreview } from '../types/research.types';
import { useResearchMutations } from '../hooks/use-campaign-research';

export function CreativeContextPreviewDialog({
  open,
  onOpenChange,
  scope,
  campaignId,
  briefId,
  locale,
  onSnapshotCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scope: BrandScope;
  campaignId: string;
  briefId?: string;
  locale: string;
  onSnapshotCreated: (snapshotId: string, contextVersion: number) => void;
}) {
  const isEn = locale === 'en';
  const mutations = useResearchMutations(scope, campaignId);
  const [preview, setPreview] = React.useState<CreativeContextPreview | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [userInstructions, setUserInstructions] = React.useState('');

  React.useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    campaignResearchService
      .previewContext(scope, campaignId, { briefId })
      .then((res) => {
        if (active) setPreview(res);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(err instanceof ApiError ? err.message : isEn ? 'Failed to load preview' : 'Không thể xem trước ngữ cảnh');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, scope, campaignId, briefId, isEn]);

  const handleConfirm = async () => {
    try {
      const snap = await mutations.createSnapshot.mutateAsync({
        briefId,
        userInstructions: userInstructions.trim() || undefined,
      });
      notify.success(
        isEn ? 'Creative Context Snapshot Created' : 'Đã tạo Snapshot Ngữ cảnh Sáng tạo',
        isEn ? `Version v${snap.contextVersion} is ready for Strategy.` : `Phiên bản v${snap.contextVersion} đã sẵn sàng cho Ý tưởng.`
      );
      onSnapshotCreated(snap.id, snap.contextVersion);
      onOpenChange(false);
    } catch (err) {
      notify.error(
        isEn ? 'Failed to create snapshot' : 'Không thể tạo snapshot',
        err instanceof ApiError ? err.message : ''
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>
          {isEn ? 'Creative Context Preview (L1–L6)' : 'Xem trước Ngữ cảnh Sáng tạo (L1–L6)'}
        </DialogTitle>
        <DialogDescription>
          {isEn
            ? 'Review mandatory Brand rules and your selected research evidence before generating concepts.'
            : 'Kiểm tra các quy tắc thương hiệu bắt buộc và bằng chứng nghiên cứu bạn đã chọn trước khi tạo ý tưởng.'}
        </DialogDescription>
      </DialogHeader>

      <div className="mt-4 max-h-[60vh] space-y-4 overflow-y-auto pr-1 text-xs">
        {loading && (
          <div className="flex items-center gap-2 py-6 text-[var(--text-muted)]">
            <Loader2 className="h-4 w-4 animate-spin" />
            {isEn ? 'Assembling Creative Context...' : 'Đang tổng hợp Ngữ cảnh Sáng tạo...'}
          </div>
        )}

        {errorMsg && (
          <div className="rounded-[12px] border border-red-300 bg-red-50 p-3 text-red-700 dark:bg-red-950/30 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        {!loading && preview && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="mint" className="font-mono text-[10px]">
                {isEn ? `Next Snapshot · v${preview.nextContextVersion}` : `Snapshot mới · v${preview.nextContextVersion}`}
              </Badge>
              <Badge variant="outline" className="font-mono text-[10px]">
                Brief v{preview.campaignBriefVersion}
              </Badge>
              <Badge variant="outline" className="font-mono text-[10px]">
                <ShieldCheck className="mr-1 h-3 w-3" />
                {isEn
                  ? `${preview.activeGovernanceRuleCount} Mandatory Governance Rules`
                  : `${preview.activeGovernanceRuleCount} Quy tắc Governance bắt buộc`}
              </Badge>
              <Badge variant="outline" className="font-mono text-[10px]">
                {isEn ? `Memory L5: ${preview.memoryItemIds.length}` : `Bộ nhớ L5: ${preview.memoryItemIds.length}`}
              </Badge>
            </div>

            {preview.warnings.length > 0 && (
              <div className="space-y-1 rounded-[12px] border border-amber-300 bg-amber-50 p-3 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                <p className="flex items-center gap-1.5 font-semibold">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {isEn ? 'Context Notices' : 'Lưu ý về dữ liệu'}
                </p>
                <ul className="list-disc space-y-0.5 pl-4">
                  {preview.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <p className="font-semibold text-[var(--text-primary)]">
                {isEn
                  ? `Selected Research L6 (${preview.selectedEvidence.length} evidence · ${preview.selectedInsights.length} insights · ${preview.excludedItemIds.length} excluded)`
                  : `Nghiên cứu L6 đã chọn (${preview.selectedEvidence.length} bằng chứng · ${preview.selectedInsights.length} insight · ${preview.excludedItemIds.length} đã loại)`}
              </p>
              {preview.selectedInsights.map((ins) => (
                <div key={ins.id} className="flex items-start gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{ins.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{ins.origin}</p>
                  </div>
                </div>
              ))}
              {preview.selectedEvidence.map((ev) => (
                <div key={ev.id} className="flex items-start gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {ev.sourceTitle ?? ev.sourceReference ?? ev.evidenceType}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {ev.providerCode} · {ev.reliabilityStatus}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-1">
              <label className="block font-semibold text-[var(--text-primary)]">
                {isEn ? 'Optional Creative Direction Notes (L3)' : 'Ghi chú định hướng bổ sung (L3 - tùy chọn)'}
              </label>
              <textarea
                rows={2}
                value={userInstructions}
                onChange={(e) => setUserInstructions(e.target.value)}
                placeholder={isEn ? 'Any extra instructions for concept generation...' : 'Yêu cầu bổ sung cho bước lên ý tưởng...'}
                className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs text-[var(--text-primary)]"
              />
            </div>
          </>
        )}
      </div>

      <DialogFooter className="mt-4">
        <Button type="button" variant="soft" onClick={() => onOpenChange(false)}>
          {isEn ? 'Back to Research' : 'Quay lại Nghiên cứu'}
        </Button>
        <Button
          type="button"
          variant="primary"
          disabled={loading || !preview || mutations.createSnapshot.isPending}
          onClick={() => void handleConfirm()}
        >
          {mutations.createSnapshot.isPending && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
          {isEn ? 'Build Snapshot & Continue to Strategy' : 'Tạo Snapshot & Sang Ý tưởng'}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
