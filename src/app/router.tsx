import { createBrowserRouter } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/constants/routes';
import { RootLayout } from './RootLayout';

// Lazy load pages for code splitting
const HomePage = lazy(() => import('@/features/home/components/HomePage'));
const PlayerPage = lazy(() => import('@/features/player/components/PlayerPage'));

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
          <Suspense fallback={<PageLoader />}>
            <HomePage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.PLAYER,
        element: (
          <Suspense fallback={<PageLoader />}>
            <PlayerPage />
          </Suspense>
        ),
      },
    ],
  },
]);
