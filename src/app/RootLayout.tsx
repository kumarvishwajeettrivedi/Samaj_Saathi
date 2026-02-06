import { Outlet } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Suspense } from 'react';
import { Portal } from '@/components/ui/Portal';
import { usePlayerStore } from '@/features/player/store/playerStore';
import { NetworkIndicator } from '@/components/ui/NetworkIndicator';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { lazyWithRetry } from '@/lib/utils/lazyWithRetry';

// Lazy load MiniPlayer with retry logic
const MiniPlayer = lazyWithRetry(() =>
  import('@/features/player/components/MiniPlayer/MiniPlayer').then(m => ({ default: m.MiniPlayer }))
);

export const RootLayout = () => {
  const mode = usePlayerStore((state) => state.mode);

  return (
    <ErrorBoundary>
      {/* Network status indicator */}
      <NetworkIndicator />

      {/* Main content outlet */}
      <Outlet />

      {/* Mini-player portal - now inside Router context */}
      <Portal>
        <AnimatePresence>
          {mode === 'mini' && (
            <ErrorBoundary fallback={null}>
              <Suspense fallback={null}>
                <MiniPlayer />
              </Suspense>
            </ErrorBoundary>
          )}
        </AnimatePresence>
      </Portal>
    </ErrorBoundary>
  );
};
