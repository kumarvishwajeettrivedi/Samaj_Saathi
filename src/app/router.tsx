import { createBrowserRouter } from 'react-router-dom';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/constants/routes';
import { RootLayout } from './RootLayout';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { lazyWithRetry } from '@/lib/utils/lazyWithRetry';

// Lazy load pages for code splitting with retry logic
const HomePage = lazyWithRetry(() => import('@/features/home/components/HomePage'));
const PlayerPage = lazyWithRetry(() => import('@/features/player/components/PlayerPage'));

// Loading fallback
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-black">
    <div className="flex flex-col items-center gap-4">
      <Skeleton className="w-12 h-12 rounded-full" />
      <Skeleton className="w-32 h-4" />
    </div>
  </div>
);

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: ROUTES.HOME,
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <HomePage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: ROUTES.PLAYER,
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <PlayerPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
    ],
  },
]);
