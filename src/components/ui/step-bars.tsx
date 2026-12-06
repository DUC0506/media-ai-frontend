import * as React from 'react';
import { cn } from '@/lib/utils';

export interface StepBarsProps extends React.HTMLAttributes<HTMLDivElement> {
  total: number;
  completed: number;
  ariaLabel?: string;
}

export function StepBars({
  total,
  completed,
  ariaLabel,
  className,
  ...props
}: StepBarsProps) {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.min(safeTotal, Math.max(0, completed));

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={safeTotal}
      aria-valuenow={safeCompleted}
      className={cn('flex items-center gap-1.5', className)}
      {...props}
    >
      {Array.from({ length: safeTotal }).map((_, index) => {
        const isDone = index < safeCompleted;
        return (
          <span
            key={index}
            className={cn(
              'h-2 flex-1 rounded-full transition-colors',
              isDone ? 'bg-[var(--brand-accent)]' : 'bg-[var(--bg-elevated)]'
            )}
          />
        );
      })}
    </div>
  );
}
