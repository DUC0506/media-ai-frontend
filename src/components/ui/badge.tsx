import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-semibold leading-[1.3] tracking-[-0.005em] transition-colors',
  {
    variants: {
      variant: {
        default: 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]',
        primary:
          'border-[var(--brand-accent)]/25 bg-[var(--brand-accent-soft)] text-[var(--brand-accent-ink)]',
        pill: 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs',
        mint: 'border-[var(--surface-mint-deep)]/40 bg-[var(--surface-mint)] text-[var(--text-primary)]',
        apricot:
          'border-transparent bg-[var(--brand-accent-soft)] text-[var(--brand-accent-ink)] font-mono text-[11px] font-normal px-2.5 py-0.5',
        success: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
        warning: 'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300',
        danger: 'border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-300',
        outline: 'border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  showDiamond?: boolean;
}

export function Badge({ className, variant, showDiamond = false, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {showDiamond && (
        <span
          aria-hidden
          className="h-1.5 w-1.5 shrink-0 rotate-45 rounded-[1px] bg-[var(--brand-accent)]"
        />
      )}
      {children}
    </div>
  );
}
