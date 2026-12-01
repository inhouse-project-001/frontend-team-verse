import { AlertCircle } from 'lucide-react';
import { getApiError } from '@/utils/apiError';
import { Button } from './Button';

export function ErrorState({ error, onRetry, title = 'Something went wrong' }: { error?: unknown; onRetry?: () => void; title?: string }) {
  const e = getApiError(error);
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-status-rejected/40 bg-status-rejected/10 px-6 py-10 text-center">
      <AlertCircle className="h-8 w-8 text-status-rejected" aria-hidden />
      <p className="font-display text-h3 text-ink">{title}</p>
      <p className="max-w-md text-body text-ink-secondary">{e.message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
