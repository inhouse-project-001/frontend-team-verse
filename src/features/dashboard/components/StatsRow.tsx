import { BookOpen, Check, Clock, Users } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import type { DashboardData } from '@/types/api';

export function StatsRow({ data }: { data: DashboardData }) {
  const { stats, myTeams, myRequests, profileStrength } = data;
  const pendingTeams = myRequests.filter((r) => r.status === 'pending').map((r) => r.team.name);
  const todo = profileStrength.checklist.find((c) => !c.done);
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard tone="blue" icon={<Users />} label="My teams" value={stats.myTeams} caption={myTeams.slice(0, 2).map((t) => t.name).join(', ') || 'Not in a team yet'} />
      <StatCard tone="purple" icon={<BookOpen />} label="New modules" value={stats.newModules} caption="Added this week" />
      <StatCard tone="cyan" icon={<Clock />} label="Pending requests" value={stats.pendingRequests} caption={pendingTeams.join(', ') || 'Nothing waiting'} />
      <StatCard tone="green" icon={<Check />} label="Profile complete" value={`${stats.completeness}%`} caption={todo ? todo.label : 'All set'} />
    </div>
  );
}
