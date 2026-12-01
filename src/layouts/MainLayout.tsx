import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { GlowBackdrop } from '@/components/common/GlowBackdrop';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { ToastHost } from '@/components/feedback/ToastHost';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { Footer } from './components/Footer';
import { NavBar } from './components/NavBar';

/** Authenticated shell: navigation bar, content column (max 1200px) and compact footer. */
export function MainLayout() {
  return (
    <div className="relative flex min-h-screen flex-col bg-base">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface-2 focus:px-4 focus:py-2">
        Skip to content
      </a>
      <GlowBackdrop />
      <div className="relative z-10 flex min-h-screen flex-col">
        <NavBar />
        <main id="main" className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 xl:px-0">
          <ErrorBoundary>
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
      <ToastHost />
    </div>
  );
}
