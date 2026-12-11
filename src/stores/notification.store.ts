import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  requiresReason?: boolean;
  reasonPlaceholder?: string;
  onConfirm?: (reason?: string) => Promise<void> | void;
  resolve?: (value: boolean) => void;
}

interface NotificationState {
  toasts: ToastItem[];
  confirmDialog: ConfirmDialogOptions | null;
  isConfirmLoading: boolean;

  addToast: (toast: Omit<ToastItem, 'id'>) => string;
  removeToast: (id: string) => void;
  openConfirm: (options: ConfirmDialogOptions) => Promise<boolean>;
  closeConfirm: (result: boolean) => void;
  setConfirmLoading: (loading: boolean) => void;
}

let toastCounter = 0;

export const useNotificationStore = create<NotificationState>((set, get) => ({
  toasts: [],
  confirmDialog: null,
  isConfirmLoading: false,

  addToast: (toastItem) => {
    if (toastItem.type === 'error' && toastItem.message) {
      const existing = get().toasts.find(
        (t) => t.type === 'error' && t.message === toastItem.message
      );
      if (existing) {
        if (
          toastItem.title &&
          toastItem.title !== 'Request failed' &&
          existing.title !== toastItem.title
        ) {
          set((state) => ({
            toasts: state.toasts.map((t) =>
              t.id === existing.id ? { ...t, title: toastItem.title } : t
            ),
          }));
        }
        return existing.id;
      }
    }

    const id = `toast_${Date.now()}_${++toastCounter}`;
    const nextToast: ToastItem = { ...toastItem, id };

    set((state) => ({
      toasts: [...state.toasts, nextToast],
    }));

    const duration = toastItem.duration ?? 4000;
    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id);
      }, duration);
    }

    return id;
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  openConfirm: (options) => {
    return new Promise<boolean>((resolve) => {
      set({
        confirmDialog: {
          ...options,
          resolve,
        },
        isConfirmLoading: false,
      });
    });
  },

  closeConfirm: (result) => {
    const dialog = get().confirmDialog;
    if (dialog?.resolve) {
      dialog.resolve(result);
    }
    set({ confirmDialog: null, isConfirmLoading: false });
  },

  setConfirmLoading: (isConfirmLoading) => set({ isConfirmLoading }),
}));

export const toast = {
  success: (title: string, message?: string, duration?: number) => {
    useNotificationStore.getState().addToast({ type: 'success', title, message, duration });
  },
  error: (title: string, message?: string, duration?: number) => {
    useNotificationStore.getState().addToast({ type: 'error', title, message, duration });
  },
  warning: (title: string, message?: string, duration?: number) => {
    useNotificationStore.getState().addToast({ type: 'warning', title, message, duration });
  },
  info: (title: string, message?: string, duration?: number) => {
    useNotificationStore.getState().addToast({ type: 'info', title, message, duration });
  },
};

export function confirmModal(
  options: Omit<ConfirmDialogOptions, 'resolve'>
): Promise<boolean> {
  return useNotificationStore.getState().openConfirm(options);
}

export const notify = {
  ...toast,
  confirm: confirmModal,
};
