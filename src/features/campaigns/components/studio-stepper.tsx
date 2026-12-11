'use client';

import * as React from 'react';
import { Check } from 'lucide-react';

export function StudioStepper({
  currentStep,
  locale,
}: {
  currentStep: 1 | 2 | 3;
  locale: string;
}) {
  const isEn = locale === 'en';
  const steps: Array<{ step: 1 | 2 | 3; label: string }> = [
    { step: 1, label: isEn ? '1. Create Post' : '1. Tạo bài viết' },
    { step: 2, label: isEn ? '2. Edit & Preview' : '2. Chỉnh sửa & Xem trước' },
    { step: 3, label: isEn ? '3. Approve & Schedule' : '3. Chốt & Lên lịch đăng' },
  ];

  return (
    <div
      aria-label={isEn ? 'Creative Studio workflow' : 'Quy trình tạo bài'}
      className="flex flex-wrap items-center gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5"
    >
      {steps.map((s, idx) => {
        const isDone = s.step < currentStep;
        const isCurrent = s.step === currentStep;
        return (
          <React.Fragment key={s.step}>
            <div className="flex items-center gap-2">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  isDone
                    ? 'bg-emerald-600 text-white'
                    : isCurrent
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                }`}
              >
                {isDone ? <Check className="h-3 w-3" /> : s.step}
              </span>
              <span
                className={`text-xs font-semibold ${
                  isCurrent
                    ? 'text-[var(--text-primary)]'
                    : isDone
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-[var(--text-muted)]'
                }`}
              >
                {s.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <span aria-hidden className="hidden text-xs text-[var(--text-muted)] sm:inline">
                →
              </span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
