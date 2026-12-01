import { ExternalLink } from 'lucide-react';
import { IconTile, TONE_STYLE } from '@/components/common/IconTile';
import { cn } from '@/utils/cn';
import type { ModuleView } from '@/types/api';
import { MODULE_META } from './teamVisuals';

export function ModuleCard({ module: m }: { module: ModuleView }) {
  const meta = MODULE_META[m.type];
  const Icon = meta.icon;
  const tone = TONE_STYLE[meta.tone];
  return (
    <article className="flex h-full flex-col gap-3.5 rounded-xl border border-line bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between">
        <IconTile icon={<Icon />} tone={meta.tone} />
        <span className={cn('rounded-full border px-2.5 py-1 text-small font-semibold', tone.border, tone.soft, tone.text)}>{meta.label}</span>
      </div>
      <h3 className="text-h3 text-ink">{m.title}</h3>
      <p className="flex-1 text-small text-ink-secondary">{m.description || 'No description yet.'}</p>
      <div className="flex items-center justify-between text-small">
        <span className="text-ink-muted">Module {m.position}</span>
        <a href={m.url} target="_blank" rel="noopener noreferrer" className={cn('inline-flex items-center gap-1.5 font-semibold', tone.text)} aria-label={`Open ${m.title} in a new tab`}>
          Open <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>
    </article>
  );
}
