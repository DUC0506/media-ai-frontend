import { McpConfirmActionView } from '@/features/mcp/components/mcp-confirm-action-view';

interface McpConfirmPageProps {
  params: Promise<{ actionId: string }>;
}

export default async function McpConfirmActionPage({ params }: McpConfirmPageProps) {
  const { actionId } = await params;
  return <McpConfirmActionView actionId={actionId} />;
}
