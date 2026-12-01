import { ChevronRight, Database, Inbox, Plus, Trash2, ArrowLeftRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants/routes';

interface Task { key: string; label: string; hint: string; icon: LucideIcon; color: string }

export type AdminTaskKey = 'master' | 'create-team' | 'change-lead' | 'requests' | 'delete-user';

const TASKS: Task[] = [
  { key: 'master', label: 'Manage master data', hint: 'Users, departments, designations', icon: Database, color: '#3D7BFF' },
  { key: 'create-team', label: 'Create team', hint: 'Name, domain and lead', icon: Plus, color: '#22D3EE' },
  { key: 'change-lead', label: 'Change team lead', hint: 'Old lead loses module edit rights', icon: ArrowLeftRight, color: '#8B5CF6' },
  { key: 'requests', label: 'Review join requests', hint: 'Jump to the approval queue', icon: Inbox, color: '#F0359F' },
  { key: 'delete-user', label: 'Delete user (soft)', hint: 'Checks leads, heads and reports first', icon: Trash2, color: '#FF5470' },
];

export function AdminTasksPanel({ pendingCount, onTask }: { pendingCount: number; onTask: (k: Exclude<AdminTaskKey, 'master'>) => void }) {
  const navigate = useNavigate();
  return (
    <Panel title="Admin tasks" subtitle="Master data and team administration">
      <ul className="space-y-3">
        {TASKS.map((t) => (
          <li key={t.key}>
            <button
              type="button"
              onClick={() => (t.key === 'master' ? navigate(ROUTES.masterData) : onTask(t.key as Exclude<AdminTaskKey, 'master'>))}
              className="flex w-full items-center gap-3.5 rounded-lg border bg-surface-2 p-3 text-left transition hover:brightness-125"
              style={{ borderColor: `${t.color}59` }}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md" style={{ background: `${t.color}29`, color: t.color }}>
                <t.icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-body font-semibold text-ink">{t.label}</span>
                <span className="block text-small text-ink-muted">{t.key === 'requests' ? `${pendingCount} waiting` : t.hint}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-ink-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
