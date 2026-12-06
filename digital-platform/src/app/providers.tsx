'use client';

import { SessionProvider } from 'next-auth/react';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { QueryProvider } from '@/components/providers/query-provider';
import { ToastProviderWrapper } from '@/components/providers/toast-provider';
import { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <QueryProvider>
          <ToastProviderWrapper>{children}</ToastProviderWrapper>
        </QueryProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}