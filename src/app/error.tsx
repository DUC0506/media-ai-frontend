'use client';

import { useEffect } from 'react';
import { ErrorBoundaryView } from '@/components/shared/error-boundary-view';

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled route error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <ErrorBoundaryView error={error} reset={reset} />
    </div>
  );
}
