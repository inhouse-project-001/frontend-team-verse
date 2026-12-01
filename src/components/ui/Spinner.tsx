import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export function Spinner({ className, label = 'Loading' }: { className?: string; label?: string }) {
  return (
    <span role="status" aria-label={label} className="inline-flex">
      <Loader2 className={cn('h-5 w-5 animate-spin text-accent-cyan', className)} aria-hidden />
    </span>
  );
}

export function FullPageSpinner({ label = 'Loading TeamHub' }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-base">
      <Spinner className="h-8 w-8" label={label} />
    </div>
  );
}
