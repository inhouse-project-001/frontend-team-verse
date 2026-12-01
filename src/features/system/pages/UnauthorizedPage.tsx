import { Buddy } from '@/components/common/Mascot';
import { ButtonLink } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';

export default function UnauthorizedPage() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <Buddy mood="oops" size={140} />
      <h1 className="text-h1 text-ink">You don’t have access to this page</h1>
      <p className="max-w-md text-body text-ink-secondary">This area is for admins only. If you think this is a mistake, contact HR.</p>
      <ButtonLink to={ROUTES.home}>Back to home</ButtonLink>
    </div>
  );
}
