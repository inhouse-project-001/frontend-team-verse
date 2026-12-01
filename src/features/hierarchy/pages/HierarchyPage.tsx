import { useLocation, useSearchParams } from 'react-router-dom';
import { Building2, Network } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { DepartmentsView } from '../components/DepartmentsView';
import { ReportingView } from '../components/ReportingView';

type View = 'reporting' | 'departments';

export default function HierarchyPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const view: View = params.get('view') === 'departments' ? 'departments' : 'reporting';
  const focus = Number(params.get('focus'));

  const setView = (v: View) => {
    const next = new URLSearchParams(params);
    if (v === 'departments') next.set('view', 'departments');
    else next.delete('view');
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization hierarchy"
        subtitle={view === 'reporting' ? 'Follow the reporting line from the top of the company down to every team member.' : 'Divisions and departments, each with its head. Not every division has sub-departments.'}
        actions={
          <SegmentedControl
            label="Hierarchy view"
            value={view}
            onChange={setView}
            items={[
              { value: 'reporting', label: 'Reporting line', icon: <Network className="h-4 w-4" /> },
              { value: 'departments', label: 'Departments', icon: <Building2 className="h-4 w-4" /> },
            ]}
          />
        }
      />
      {view === 'reporting' ? (
        <ReportingView meId={user?.id ?? 0} focusId={Number.isFinite(focus) && focus > 0 ? focus : null} focusSearch={!!(location.state as { focusSearch?: boolean } | null)?.focusSearch} />
      ) : (
        <DepartmentsView />
      )}
    </div>
  );
}
