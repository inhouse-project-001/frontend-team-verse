import { Buddy } from '@/components/common/Mascot';
import { ButtonLink } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-base px-6 text-center">
      <Buddy mood="oops" size={160} />
      <h1 className="text-h1 text-ink">Page not found</h1>
      <p className="max-w-md text-body text-ink-secondary">The page you’re looking for doesn’t exist or has moved.</p>
      <ButtonLink to={ROUTES.home}>Go to home</ButtonLink>
    </div>
  );
}
