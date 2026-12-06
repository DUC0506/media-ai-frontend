'use client';

import React, { useEffect } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, Loader2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useNotificationStore, type ConfirmDialogOptions } from '@/stores/notification.store';

interface ConfirmDialogModalProps {
  confirmDialog: ConfirmDialogOptions;
  isConfirmLoading: boolean;
  onClose: (result: boolean) => void;
  setConfirmLoading: (loading: boolean) => void;
}

function ConfirmDialogModal({
  confirmDialog,
  isConfirmLoading,
  onClose,
  setConfirmLoading,
}: ConfirmDialogModalProps) {
  const t = useTranslations('notifications');
  const tCommon = useTranslations('common');
  const [reason, setReason] = React.useState('');
  const [reasonError, setReasonError] = React.useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isConfirmLoading) {
        onClose(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isConfirmLoading, onClose]);

  const handleConfirmAction = async () => {
    if (confirmDialog.requiresReason && !reason.trim()) {
      setReasonError(true);
      return;
    }
    if (confirmDialog.onConfirm) {
      setConfirmLoading(true);
      try {
        await confirmDialog.onConfirm(confirmDialog.requiresReason ? reason.trim() : undefined);
        onClose(true);
      } catch (err) {
        console.error('Error during confirmation:', err);
      } finally {
        setConfirmLoading(false);
      }
    } else {
      onClose(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
      <div
        className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] shadow-2xl"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start gap-4">
          <div
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl',
              confirmDialog.variant === 'danger'
                ? 'bg-rose-500/15 text-rose-500'
                : confirmDialog.variant === 'warning'
                  ? 'bg-amber-500/15 text-amber-500'
                  : 'bg-[var(--brand-accent-soft)] text-[var(--brand-accent-ink)]'
            )}
          >
            {confirmDialog.variant === 'danger' || confirmDialog.variant === 'warning' ? (
              <AlertTriangle className="h-5 w-5" />
            ) : (
              <Info className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="text-base font-bold leading-tight">{confirmDialog.title}</h3>
            <p className="pt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              {confirmDialog.message}
            </p>
          </div>
        </div>

        {confirmDialog.requiresReason && (
          <div className="space-y-1.5 pt-1">
            <label className="block text-xs font-semibold">{t('reasonLabel')}</label>
            <textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (e.target.value.trim()) setReasonError(false);
              }}
              rows={2}
              placeholder={confirmDialog.reasonPlaceholder || t('reasonPlaceholder')}
              className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]"
            />
            {reasonError && (
              <p className="text-[11px] font-medium text-rose-500">{t('reasonRequired')}</p>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onClose(false)}
            disabled={isConfirmLoading}
          >
            {confirmDialog.cancelLabel || tCommon('cancel')}
          </Button>

          <Button
            type="button"
            variant={confirmDialog.variant === 'danger' ? 'danger' : 'primary'}
            size="sm"
            onClick={handleConfirmAction}
            disabled={isConfirmLoading}
          >
            {isConfirmLoading && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
            {confirmDialog.confirmLabel || tCommon('confirm')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function NotificationProvider() {
  const t = useTranslations('notifications');

  const toasts = useNotificationStore((state) => state.toasts);
  const removeToast = useNotificationStore((state) => state.removeToast);
  const confirmDialog = useNotificationStore((state) => state.confirmDialog);
  const closeConfirm = useNotificationStore((state) => state.closeConfirm);
  const isConfirmLoading = useNotificationStore((state) => state.isConfirmLoading);
  const setConfirmLoading = useNotificationStore((state) => state.setConfirmLoading);

  return (
    <>
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-[9999] flex w-full max-w-sm flex-col gap-2.5 pointer-events-none sm:max-w-md"
      >
        {toasts.map((toastItem) => {
          const isSuccess = toastItem.type === 'success';
          const isError = toastItem.type === 'error';
          const isWarning = toastItem.type === 'warning';

          return (
            <div
              key={toastItem.id}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-2xl border bg-[var(--bg-surface)]/95 p-4 text-[var(--text-primary)] shadow-xl backdrop-blur-md transition-all duration-300',
                isSuccess
                  ? 'border-emerald-500/35'
                  : isError
                    ? 'border-rose-500/35'
                    : isWarning
                      ? 'border-amber-500/35'
                      : 'border-[var(--brand-accent)]/35'
              )}
            >
              <div className="mt-0.5 shrink-0">
                {isSuccess && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                {isError && <AlertCircle className="h-5 w-5 text-rose-500" />}
                {isWarning && <AlertTriangle className="h-5 w-5 text-amber-500" />}
                {!isSuccess && !isError && !isWarning && (
                  <Info className="h-5 w-5 text-[var(--brand-accent)]" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <h4 className="text-xs font-bold leading-tight">{toastItem.title}</h4>
                {toastItem.message && (
                  <p className="line-clamp-3 text-xs leading-normal text-[var(--text-muted)]">
                    {toastItem.message}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeToast(toastItem.id)}
                className="-mr-1 -mt-1 shrink-0 rounded-lg p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                title={t('closeToast')}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {confirmDialog && (
        <ConfirmDialogModal
          confirmDialog={confirmDialog}
          isConfirmLoading={isConfirmLoading}
          onClose={closeConfirm}
          setConfirmLoading={setConfirmLoading}
        />
      )}
    </>
  );
}
