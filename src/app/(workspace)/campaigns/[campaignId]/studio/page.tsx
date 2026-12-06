import { CampaignStudioPageView } from '@/features/campaigns/components/campaign-studio-view';

export default async function CampaignStudioPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { campaignId } = await params;
  return <CampaignStudioPageView campaignId={campaignId} />;
}
