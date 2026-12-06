import * as React from 'react';
import { cn } from '@/lib/utils';

export interface MorningPanelProps extends React.HTMLAttributes<HTMLElement> {
  showDotGrid?: boolean;
}

export function MorningPanel({
  showDotGrid = true,
  className,
  children,
  ...props
}: MorningPanelProps) {
  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-[28px] surface-morning-panel p-6 sm:p-10',
        className
      )}
      {...props}
    >
      {showDotGrid && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 surface-dot-grid"
        />
      )}
      <div className="relative z-10">{children}</div>
    </section>
  );
}
