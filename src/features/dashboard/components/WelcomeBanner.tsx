import { Buddy } from '@/components/common/Mascot';
import { ButtonLink } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import type { DashboardData } from '@/types/api';
import { firstName, plural } from '@/utils/format';

export function WelcomeBanner({ name, stats }: { name: string; stats: DashboardData['stats'] }) {
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <section className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-xl border border-accent-blue/50 bg-gradient-to-br from-[#16204F] to-[#34196B] p-8 shadow-glow-blue sm:flex-row sm:items-center sm:p-10">
      <div className="max-w-xl">
        <p className="font-sans text-label uppercase text-accent-cyan">{today}</p>
        <h1 className="mt-2 text-h1 text-ink">Welcome back, {firstName(name)}</h1>
        <p className="mt-2.5 text-body text-ink-secondary">
          You have {plural(stats.pendingRequests, 'pending join request')} and {plural(stats.newModules, 'new learning module')} in your teams.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink to={ROUTES.teams}>Browse teams</ButtonLink>
          <ButtonLink to={ROUTES.hierarchy} variant="secondary">View hierarchy</ButtonLink>
          <ButtonLink to={ROUTES.profile} variant="ghost">Edit profile</ButtonLink>
        </div>
      </div>
      <Buddy mood="celebrate" size={220} className="hidden shrink-0 sm:block" />
    </section>
  );
}
