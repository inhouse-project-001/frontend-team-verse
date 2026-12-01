import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface State { error: Error | null }

/** Catches render errors so one broken widget never blanks the whole app. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // TODO(BACKEND/OPS): forward to the company's error-tracking service (e.g. Sentry) here.
    console.error('Unhandled UI error', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded-xl border border-status-rejected/40 bg-status-rejected/10 p-10 text-center">
        <AlertCircle className="h-9 w-9 text-status-rejected" aria-hidden />
        <h2 className="text-h2 text-ink">Something broke on this page</h2>
        <p className="text-body text-ink-secondary">Reload to try again. If it keeps happening, tell your admin.</p>
        <button type="button" className="rounded-md border border-line-strong bg-surface-2 px-5 py-3 font-semibold text-ink hover:border-accent-cyan" onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    );
  }
}
