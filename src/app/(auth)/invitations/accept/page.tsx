import { Suspense } from 'react';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { AcceptInvitationCard } from '@/features/auth/components/accept-invitation-card';

export default function AcceptInvitationPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <AcceptInvitationCard />
    </Suspense>
  );
}
