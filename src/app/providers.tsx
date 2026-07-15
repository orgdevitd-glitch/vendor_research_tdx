import * as React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { ReducedMotionProvider } from '@/components/motion/ReducedMotionProvider';
import { createQueryClient } from './queryClient';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ReducedMotionProvider>
        {children}
        <Toaster
          position="top-center"
          richColors={false}
          toastOptions={{
            className: 'border border-black-12 bg-white text-black shadow-popover',
          }}
        />
      </ReducedMotionProvider>
    </QueryClientProvider>
  );
}