import { Panel } from '@/components/ui/Panel';
import { BAR_GRADIENTS, BarList } from '@/components/data-display/BarList';
import { EmptyState } from '@/components/ui/EmptyState';
import type { DashboardData } from '@/types/api';

export function TeamSizesPanel({ teamSizes }: { teamSizes: DashboardData['teamSizes'] }) {
  return (
    <Panel title="Team sizes across the company" subtitle="Active members per team">
      {teamSizes.length === 0 ? (
        <EmptyState title="No teams yet" message="Team sizes appear here once teams exist." />
      ) : (
        <BarList
          items={teamSizes.map((t, i) => ({ key: t.teamId, label: t.name, value: t.members, valueLabel: `${t.members} members`, barClass: BAR_GRADIENTS[i % BAR_GRADIENTS.length] }))}
        />
      )}
    </Panel>
  );
}
