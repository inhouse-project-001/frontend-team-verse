import { ErrorState } from '@/components/ui/ErrorState';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { MyRequestsPanel } from '../components/MyRequestsPanel';
import { MyTeamsPanel } from '../components/MyTeamsPanel';
import { ProfileStrengthPanel } from '../components/ProfileStrengthPanel';
import { QuickActionsPanel } from '../components/QuickActionsPanel';
import { ReportingLinePanel } from '../components/ReportingLinePanel';
import { StatsRow } from '../components/StatsRow';
import { TeamSizesPanel } from '../components/TeamSizesPanel';
import { WelcomeBanner } from '../components/WelcomeBanner';
import { useGetDashboardQuery } from '../services/dashboardApi';

/** Member home. Admins reach it through the "Home" link (the admin console is their landing page). */
export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useGetDashboardQuery();
  if (isLoading) return <PageSkeleton />;
  if (isError || !data || !user) return <ErrorState error={error} onRetry={() => void refetch()} title="Couldn’t load your dashboard" />;

  return (
    <div className="space-y-7">
      <WelcomeBanner name={user.name} stats={data.stats} />
      <StatsRow data={data} />
      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <TeamSizesPanel teamSizes={data.teamSizes} />
        <ProfileStrengthPanel strength={data.profileStrength} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <MyTeamsPanel teams={data.myTeams} />
        <ReportingLinePanel line={data.reportingLine} meId={user.id} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <MyRequestsPanel requests={data.myRequests} />
        <QuickActionsPanel />
      </div>
    </div>
  );
}
