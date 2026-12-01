import { Navigate } from 'react-router-dom';
import { BookOpen, Check, Network, Users } from 'lucide-react';
import { Buddy } from '@/components/common/Mascot';
import { Logo } from '@/components/common/Logo';
import { ROUTES } from '@/constants/routes';
import { LoginForm } from '../components/LoginForm';
import { useAuth } from '../hooks/useAuth';

const PILLS = [
  { icon: Network, label: 'Org hierarchy', cls: 'border-accent-cyan/40 bg-accent-cyan/10 text-accent-cyan' },
  { icon: Users, label: 'Team collaboration', cls: 'border-accent-magenta/40 bg-accent-magenta/10 text-[#FF6FBA]' },
  { icon: BookOpen, label: 'Learning modules', cls: 'border-accent-green/40 bg-accent-green/10 text-accent-green' },
];

export default function LoginPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  if (isAuthenticated) return <Navigate to={isAdmin ? ROUTES.admin : ROUTES.home} replace />;

  return (
    <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_480px] lg:gap-16 xl:px-0">
      <section className="relative hidden lg:block">
        <Logo size={48} nameClassName="text-h1" />
        <h1 className="mt-6 max-w-[620px] font-display text-[54px] font-bold leading-[62px] text-ink">
          Your people, your teams — <span className="bg-gradient-to-r from-accent-blue to-accent-magenta bg-clip-text text-transparent">all in one hub.</span>
        </h1>
        <p className="mt-5 max-w-[560px] text-body text-ink-secondary">
          Find colleagues, see who reports to whom, join teams and learn together. Sign in with your work email to continue.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2.5">
          {PILLS.map(({ icon: Icon, label, cls }) => (
            <li key={label} className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-small font-semibold ${cls}`}>
              <Icon className="h-4 w-4" aria-hidden />
              <span className="text-ink">{label}</span>
            </li>
          ))}
        </ul>
        <div className="relative mt-8 h-[300px]" aria-hidden>
          <div className="absolute left-[220px] top-0 flex h-[300px] w-[300px] items-center justify-center rounded-full border border-accent-purple/35 bg-accent-purple/10">
            <Buddy size={240} />
          </div>
          <div className="absolute left-0 top-16 flex items-center gap-3 rounded-lg border border-accent-cyan/45 bg-surface-2 p-3.5 shadow-glow-cyan">
            <div className="flex -space-x-2.5">
              {['from-accent-blue to-accent-cyan', 'from-accent-magenta to-accent-purple', 'from-accent-green to-accent-cyan'].map((g) => (
                <span key={g} className={`h-8 w-8 rounded-full bg-gradient-to-br ring-2 ring-surface-2 ${g}`} />
              ))}
            </div>
            <div>
              <p className="text-small font-semibold text-ink">Your teams</p>
              <p className="text-small text-ink-muted">Leads, members &amp; modules</p>
            </div>
          </div>
          <div className="absolute bottom-6 left-[420px] flex items-center gap-2.5 rounded-lg border border-accent-green/45 bg-surface-2 py-3 pl-3 pr-4 shadow-glow-green">
            <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-accent-green/15 text-accent-green">
              <Check className="h-4 w-4" />
            </span>
            <span className="text-small font-semibold text-ink">Request approved</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="signin-title" className="w-full rounded-xl border border-accent-blue/40 bg-surface/90 p-8 shadow-glow-purple backdrop-blur-xl sm:p-10">
        <div className="mb-6 lg:hidden">
          <Logo />
        </div>
        <h2 id="signin-title" className="text-h1 text-ink">Welcome back</h2>
        <p className="mb-6 mt-1.5 text-body text-ink-secondary">Sign in with your work email and password.</p>
        <LoginForm />
      </section>
    </div>
  );
}
