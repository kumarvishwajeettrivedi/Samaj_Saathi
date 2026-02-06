import { Outlet } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { lazy, Suspense } from 'react';
import { Portal } from '@/components/ui/Portal';
import { usePlayerStore } from '@/features/player/store/playerStore';
import { NetworkIndicator } from '@/components/ui/NetworkIndicator';

// Lazy load MiniPlayer
const MiniPlayer = lazy(() => import('@/features/player/components/MiniPlayer/MiniPlayer').then(m => ({ default: m.MiniPlayer })));

export const RootLayout = () => {
  const mode = usePlayerStore((state) => state.mode);

  return (
    <>
      {/* Network status indicator */}
      <NetworkIndicator />

      {/* Main content outlet */}
      <Outlet />

      {/* Mini-player portal - now inside Router context */}
      <Portal>
        <AnimatePresence>
          {mode === 'mini' && (
            <Suspense fallback={null}>
              <MiniPlayer />
            </Suspense>
          )}
        </AnimatePresence>
      </Portal>
    </>
  );
};
