import * as React from 'react';
import { WorkflowsWorkspace } from '@/features/workflows/components/workflows-workspace';

export default function WorkflowsPage() {
  return (
    <React.Suspense fallback={null}>
      <WorkflowsWorkspace />
    </React.Suspense>
  );
}
