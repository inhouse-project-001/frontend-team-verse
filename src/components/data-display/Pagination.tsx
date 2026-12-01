import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export function Pagination({ page, pageCount, onChange }: { page: number; pageCount: number; onChange: (p: number) => void }) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  const btn = 'flex h-9 min-w-9 items-center justify-center rounded-md border px-2 text-small font-semibold transition';
  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-2">
      <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)} className={cn(btn, 'border-line text-ink-secondary hover:text-ink disabled:opacity-40')}>
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pages.map((p) => (
        <button key={p} type="button" aria-current={p === page ? 'page' : undefined} onClick={() => onChange(p)} className={cn(btn, p === page ? 'border-accent-cyan/50 bg-accent-cyan/10 text-accent-cyan' : 'border-line text-ink-secondary hover:text-ink')}>
          {p}
        </button>
      ))}
      <button type="button" aria-label="Next page" disabled={page === pageCount} onClick={() => onChange(page + 1)} className={cn(btn, 'border-line text-ink-secondary hover:text-ink disabled:opacity-40')}>
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
