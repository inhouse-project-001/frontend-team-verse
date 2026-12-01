import { Outlet } from 'react-router-dom';
import { GlowBackdrop } from '@/components/common/GlowBackdrop';
import { ToastHost } from '@/components/feedback/ToastHost';
import { Footer } from './components/Footer';

/** Public shell used by the login page. */
export function AuthLayout() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-base">
      <GlowBackdrop />
      <div className="relative z-10 flex min-h-screen flex-col">
        <main className="flex flex-1 items-center">
          <Outlet />
        </main>
        <Footer />
      </div>
      <ToastHost />
    </div>
  );
}
