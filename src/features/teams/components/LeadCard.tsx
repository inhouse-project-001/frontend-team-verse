import { Crown, Mail } from 'lucide-react';
import { TeamCaptain } from '@/components/common/Mascot';
import { Chip } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import type { TeamDetail } from '@/types/api';

/** The visually distinct team-lead section (crowned mascot, gradient frame, stat tiles). */
export function LeadCard({ detail }: { detail: TeamDetail }) {
  const lead = detail.lead;
  if (!lead) return null;
  const stats = [
    { value: String(detail.team.memberCount), label: 'Active members', cls: 'border-accent-cyan/35 text-accent-cyan' },
    { value: String(detail.modules.length), label: 'Learning modules', cls: 'border-accent-green/35 text-accent-green' },
    { value: lead.level || '—', label: 'Level', cls: 'border-accent-magenta/35 text-[#FF6FBA]' },
  ];
  return (
    <section aria-label="Team lead" className="relative overflow-hidden rounded-xl bg-gradient-to-r from-accent-magenta to-accent-purple p-[2px] shadow-glow-magenta">
      <div className="relative flex flex-col items-start gap-7 rounded-[26px] bg-surface-2 p-6 sm:p-8 lg:flex-row lg:items-center">
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-72 w-72 rounded-full bg-accent-magenta/25 blur-[80px]" />
        <div className="relative flex h-[190px] w-[190px] shrink-0 items-center justify-center rounded-full border-2 border-accent-magenta/50 bg-white/5">
          <TeamCaptain size={160} />
        </div>
        <div className="relative min-w-0 flex-1 space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-status-pending/55 bg-status-pending/15 px-3 py-1 text-label uppercase text-status-pending">
            <Crown className="h-3.5 w-3.5" aria-hidden /> Team lead
          </span>
          <h2 className="text-h1 text-ink">{lead.name}</h2>
          <p className="text-body font-semibold text-ink-secondary">{lead.designationTitle} · {lead.departmentName}</p>
          {detail.leadBio && <p className="max-w-xl text-body text-ink-secondary">{detail.leadBio}</p>}
          {lead.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {lead.skills.slice(0, 4).map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </div>
          )}
        </div>
        <div className="relative flex w-full flex-col gap-2.5 lg:w-[230px]">
          {stats.map((s) => (
            <div key={s.label} className={`flex items-center gap-3 rounded-md border bg-white/[0.04] px-3.5 py-2.5 ${s.cls}`}>
              <span className="font-display text-h3">{s.value}</span>
              <span className="text-small text-ink-muted">{s.label}</span>
            </div>
          ))}
          <ButtonLink to={ROUTES.profileOf(lead.id)} fullWidth>View profile</ButtonLink>
          <a href={`mailto:${lead.email}`} className="inline-flex items-center justify-center gap-2 text-small font-semibold text-ink-secondary hover:text-ink">
            <Mail className="h-4 w-4" aria-hidden /> Email {lead.name.split(' ')[0]}
          </a>
        </div>
      </div>
    </section>
  );
}
