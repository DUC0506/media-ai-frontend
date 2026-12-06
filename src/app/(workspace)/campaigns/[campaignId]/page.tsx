import { CampaignWorkspacePageView } from '@/features/campaigns/components/campaign-workspace-view';

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { campaignId } = await params;
  return <CampaignWorkspacePageView campaignId={campaignId} />;
}
