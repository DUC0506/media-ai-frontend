import { describe, expect, it } from 'vitest';
import type { CreativeConcept, CreativeItem, CreativeRevision } from '../types/campaign.types';
import {
  deriveNormalizedStates,
  extractPostMedia,
  formatVariantLabel,
  getLatestRevision,
  isChildMediaItem,
  sortRevisionsNewestFirst,
} from '../lib/studio-item-helpers';

function makeItem(overrides: Partial<CreativeItem> = {}): CreativeItem {
  return {
    id: 'item-1',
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
    currentRevisionNo: 2,
    approvedRevisionNo: null,
    idempotencyKey: null,
    lockVersion: 1,
    createdBy: 'usr-1',
    createdAt: '2026-12-08T00:00:00Z',
    updatedAt: '2026-12-08T00:00:00Z',
    ...overrides,
  };
}

function makeRev(revisionNo: number, status = 'READY'): CreativeRevision {
  return {
    id: `rev-${revisionNo}`,
    organizationId: 'org-1',
    campaignId: 'camp-1',
    creativeItemId: 'item-1',
    revisionNo,
    parentRevisionNo: revisionNo > 1 ? revisionNo - 1 : null,
    changeSummary: null,
    status,
    promptSnapshot: null,
    textPayload: { body: `Copy v${revisionNo}` },
    assetId: null,
    assetVersionNo: null,
    assetSha256Checksum: null,
    overlaySpec: null,
    complianceReport: null,
    providerCode: 'LOCAL_STUB',
  };
}

describe('studio-item-helpers', () => {
  it('picks highest revisionNo regardless of descending or ascending API order', () => {
    const desc = [makeRev(3), makeRev(2), makeRev(1)];
    const asc = [makeRev(1), makeRev(2), makeRev(3)];

    expect(getLatestRevision(desc)?.revisionNo).toBe(3);
    expect(getLatestRevision(asc)?.revisionNo).toBe(3);
    expect(getLatestRevision([])).toBeNull();
    expect(sortRevisionsNewestFirst(asc).map((r) => r.revisionNo)).toEqual([3, 2, 1]);
  });

  it('produces distinct variant labels for multiple items sharing channel and format', () => {
    const concepts: CreativeConcept[] = [
      {
        id: 'c-1',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        brandId: 'brand-1',
        campaignId: 'camp-1',
        strategyId: 's-1',
        title: 'Winter Hydration',
        hook: null,
        storytellingAngle: null,
        cta: null,
        visualDirection: null,
        productionBrief: null,
        evidenceRefs: [],
        hypotheses: [],
        selected: true,
        versionNo: 1,
      },
    ];
    const items = [
      makeItem({ id: 'i-1', conceptId: 'c-1', variationType: null }),
      makeItem({ id: 'i-2', parentItemId: 'i-1', variationType: 'AB_COPY' }),
      makeItem({ id: 'i-3', parentItemId: 'i-1', variationType: 'TONE_SHIFT' }),
      makeItem({ id: 'i-4', title: '  Flash Sale Tết 12.12  ' }),
    ];

    const labels = items.map((it) => formatVariantLabel(it, items, concepts, 'en'));
    expect(new Set(labels).size).toBe(4);
    expect(labels[0]).toContain('Winter Hydration');
    expect(labels[1]).toContain('A/B Copy');
    expect(labels[2]).toContain('Tone Shift');
    expect(labels[3]).toBe('Flash Sale Tết 12.12');
  });

  it('gates approval actions accurately across lifecycle states', () => {
    const rev2 = makeRev(2, 'READY');

    const readyState = deriveNormalizedStates(makeItem({ status: 'READY' }), rev2);
    expect(readyState.generation).toBe('READY');
    expect(readyState.review).toBe('NOT_SUBMITTED');
    expect(readyState.canApprove).toBe(true);
    expect(readyState.canReject).toBe(true);

    const approvedSameRev = deriveNormalizedStates(
      makeItem({ status: 'APPROVED', currentRevisionNo: 2, approvedRevisionNo: 2 }),
      rev2
    );
    expect(approvedSameRev.review).toBe('APPROVED');
    expect(approvedSameRev.canApprove).toBe(false);
    expect(approvedSameRev.canReject).toBe(false);

    const approvedWithNewerRev = deriveNormalizedStates(
      makeItem({ status: 'IN_REVIEW', currentRevisionNo: 3, approvedRevisionNo: 2 }),
      makeRev(3, 'READY')
    );
    expect(approvedWithNewerRev.hasUnapprovedNewerRevision).toBe(true);
    expect(approvedWithNewerRev.canApprove).toBe(true);

    const generating = deriveNormalizedStates(makeItem({ status: 'GENERATING' }), null);
    expect(generating.generation).toBe('GENERATING');
    expect(generating.canApprove).toBe(false);
    expect(generating.canReject).toBe(false);
  });

  it('extracts multi-media attachments and identifies child companion images', () => {
    const rev = makeRev(2, 'READY');
    const revWithMedia: CreativeRevision = {
      ...rev,
      assetId: 'a-1',
      textPayload: {
        body: 'Hello',
        mediaAttachments: [
          { assetId: 'a-1', mediaType: 'IMAGE', title: 'Pic 1' },
          { assetId: 'a-2', mediaType: 'VIDEO', title: 'Clip 1' },
        ],
      },
    };
    const extracted = extractPostMedia(revWithMedia);
    expect(extracted).toHaveLength(2);
    expect(extracted[0].assetId).toBe('a-1');
    expect(extracted[1].mediaType).toBe('VIDEO');

    const post = makeItem({ id: 'post-1', studioType: 'CONTENT' });
    const childImg = makeItem({ id: 'img-child', studioType: 'IMAGE', parentItemId: 'post-1' });
    const standaloneImg = makeItem({ id: 'img-alone', studioType: 'IMAGE', parentItemId: null });
    const all = [post, childImg, standaloneImg];

    expect(isChildMediaItem(childImg, all)).toBe(true);
    expect(isChildMediaItem(standaloneImg, all)).toBe(false);
  });
});
