import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-[12px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none active:scale-[0.98]',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] shadow-ink-button hover:bg-[var(--brand-primary-hover)]',
        secondary:
          'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--text-muted)]/50',
        soft:
          'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--surface-sage)]',
        accent:
          'bg-[var(--brand-accent)] text-white shadow-ink-button hover:bg-[var(--brand-accent-ink)]',
        outline:
          'border border-[var(--border-subtle)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]',
        ghost:
          'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
        danger: 'bg-rose-600 text-white shadow-xs hover:bg-rose-700',
        link: 'text-[var(--brand-primary)] underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        sm: 'h-[38px] rounded-[12px] px-3.5 text-[13px] tracking-[-0.005em]',
        md: 'h-[46px] rounded-[12px] px-5 text-[15px] tracking-[-0.01em]',
        lg: 'h-12 rounded-[12px] px-6 text-base tracking-[-0.01em]',
        icon: 'h-[38px] w-[38px] rounded-[12px]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
