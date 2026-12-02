'use client';

import { type ReactNode } from 'react';
import { NotificationProvider } from '@/components/ui/notification-provider';
import { AuthSessionProvider } from './auth-session-provider';
import { QueryProvider } from './query-provider';
import { ThemeProvider } from './theme-provider';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <ThemeProvider>
        <AuthSessionProvider>
          {children}
          <NotificationProvider />
        </AuthSessionProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}
