import { humanizeCreativeFormat } from '@/lib/i18n/human-labels';
import type {
  CreativeConcept,
  CreativeItem,
  CreativeRevision,
} from '../types/campaign.types';

export type NormalizedGenerationState = 'GENERATING' | 'READY' | 'FAILED';
export type NormalizedReviewState = 'NOT_SUBMITTED' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';

export interface NormalizedStudioStates {
  generation: NormalizedGenerationState;
  review: NormalizedReviewState;
  canApprove: boolean;
  canReject: boolean;
  hasUnapprovedNewerRevision: boolean;
}

/**
 * Returns the revision with the highest {@code revisionNo} regardless of API sort order
 * (backend returns descending; some mocks/tests return ascending).
 */
export function getLatestRevision(revisions: CreativeRevision[]): CreativeRevision | null {
  if (!revisions || revisions.length === 0) return null;
  let latest = revisions[0];
  for (let i = 1; i < revisions.length; i += 1) {
    if (revisions[i].revisionNo > latest.revisionNo) {
      latest = revisions[i];
    }
  }
  return latest;
}

export function sortRevisionsNewestFirst(revisions: CreativeRevision[]): CreativeRevision[] {
  return [...revisions].sort((a, b) => b.revisionNo - a.revisionNo);
}

function humanizeVariationType(variationType: string | null | undefined, locale?: string): string | null {
  const isEn = locale === 'en';
  switch (variationType) {
    case 'AB_COPY':
      return isEn ? 'A/B Copy' : 'Biến thể A/B';
    case 'TONE_SHIFT':
      return isEn ? 'Tone Shift' : 'Đổi giọng văn';
    case 'SIZE_ADAPTATION':
      return isEn ? 'Size Adapt' : 'Đổi kích thước';
    case 'VISUAL_VARIANT':
      return isEn ? 'Visual Variant' : 'Biến thể ảnh';
    case 'CHANNEL_ADAPTATION':
      return isEn ? 'Channel Adapt' : 'Chuyển kênh';
    default:
      return null;
  }
}

/**
 * Builds a meaningful, non-duplicated display label for a CreativeItem using concept title,
 * variation type, aspect ratio, and deterministic sequence number when siblings share the
 * same channel and format.
 */
export function formatVariantLabel(
  item: CreativeItem,
  allItems: CreativeItem[],
  concepts: CreativeConcept[] = [],
  locale?: string
): string {
  const customTitle = item.title?.trim();
  if (customTitle) {
    return customTitle;
  }

  const formatLabel = humanizeCreativeFormat(item.formatType, locale);
  const concept = item.conceptId ? concepts.find((c) => c.id === item.conceptId) : undefined;
  const variationLabel = humanizeVariationType(item.variationType, locale);

  const sameGroup = allItems.filter(
    (other) => other.channel === item.channel && other.formatType === item.formatType
  );
  const indexInGroup = sameGroup.findIndex((other) => other.id === item.id);
  const seqSuffix = sameGroup.length > 1 && indexInGroup >= 0 ? ` #${indexInGroup + 1}` : '';

  const angleParts: string[] = [];
  if (concept?.title) {
    angleParts.push(concept.title);
  }
  if (variationLabel) {
    angleParts.push(variationLabel);
  }
  if (item.aspectRatio && item.studioType === 'IMAGE') {
    angleParts.push(item.aspectRatio);
  }

  if (angleParts.length > 0) {
    return `${formatLabel} · ${angleParts.join(' · ')}${seqSuffix}`;
  }
  return `${formatLabel}${seqSuffix}`;
}

/**
 * Separates flat backend {@code CreativeItemStatus} into distinct Generation & Review lifecycles
 * and gates Approve/Reject actions accurately.
 */
export interface PostMediaAttachment {
  assetId: string;
  mediaType: 'IMAGE' | 'VIDEO';
  title?: string;
  childItemId?: string;
}

/**
 * Extracts all attached images/videos from a revision (supports both multi-media
 * {@code textPayload.mediaAttachments} and legacy single {@code revision.assetId}).
 */
export function extractPostMedia(revision: CreativeRevision | null): PostMediaAttachment[] {
  if (!revision) return [];
  const result: PostMediaAttachment[] = [];
  const seen = new Set<string>();

  const rawList = revision.textPayload?.mediaAttachments;
  if (Array.isArray(rawList)) {
    for (const entry of rawList) {
      if (entry && typeof entry === 'object' && typeof (entry as { assetId?: unknown }).assetId === 'string') {
        const obj = entry as {
          assetId: string;
          mediaType?: string;
          title?: string;
          childItemId?: string;
        };
        if (!seen.has(obj.assetId)) {
          seen.add(obj.assetId);
          result.push({
            assetId: obj.assetId,
            mediaType: obj.mediaType === 'VIDEO' ? 'VIDEO' : 'IMAGE',
            title: typeof obj.title === 'string' ? obj.title : undefined,
            childItemId: typeof obj.childItemId === 'string' ? obj.childItemId : undefined,
          });
        }
      }
    }
  }

  if (revision.assetId && !seen.has(revision.assetId)) {
    result.unshift({
      assetId: revision.assetId,
      mediaType: 'IMAGE',
    });
  }

  return result;
}

/**
 * Returns true when an IMAGE item is a companion visual owned by a parent CONTENT post,
 * so it is rendered inside the parent post's media gallery instead of a separate sidebar tab.
 */
export function isChildMediaItem(item: CreativeItem, allItems: CreativeItem[]): boolean {
  if (item.studioType !== 'IMAGE' || !item.parentItemId) {
    return false;
  }
  return allItems.some((parent) => parent.id === item.parentItemId && parent.studioType === 'CONTENT');
}

export function deriveNormalizedStates(
  item: CreativeItem,
  latestRev: CreativeRevision | null
): NormalizedStudioStates {
  const status = item.status;
  const hasUnapprovedNewerRevision =
    item.approvedRevisionNo != null && item.currentRevisionNo > item.approvedRevisionNo;

  let generation: NormalizedGenerationState = 'READY';
  if (status === 'GENERATING' || status === 'DRAFT') {
    generation = 'GENERATING';
  } else if (status === 'FAILED' || status === 'RECONCILIATION_REQUIRED') {
    generation = 'FAILED';
  }

  let review: NormalizedReviewState = 'NOT_SUBMITTED';
  if (status === 'APPROVED' || status === 'READY_TO_PUBLISH') {
    review = hasUnapprovedNewerRevision ? 'PENDING_REVIEW' : 'APPROVED';
  } else if (status === 'IN_REVIEW') {
    review = 'PENDING_REVIEW';
  } else if (status === 'REJECTED') {
    review = 'REJECTED';
  }

  const revReady = Boolean(
    latestRev &&
      latestRev.status !== 'GENERATING' &&
      latestRev.status !== 'QUEUED' &&
      latestRev.status !== 'PENDING' &&
      latestRev.status !== 'FAILED'
  );

  const isLatestAlreadyApproved =
    (status === 'APPROVED' || status === 'READY_TO_PUBLISH') && !hasUnapprovedNewerRevision;

  const canApprove = Boolean(revReady && generation === 'READY' && !isLatestAlreadyApproved);
  const canReject = Boolean(
    revReady && generation === 'READY' && status !== 'REJECTED' && !isLatestAlreadyApproved
  );

  return {
    generation,
    review,
    canApprove,
    canReject,
    hasUnapprovedNewerRevision,
  };
}
