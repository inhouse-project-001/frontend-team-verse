import { LogoMark } from '@/components/common/Logo';

export function Footer() {
  return (
    <footer className="relative border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-4 py-5 text-small text-ink-muted sm:flex-row sm:px-6 xl:px-0">
        <div className="flex items-center gap-2.5">
          <LogoMark size={24} />
          <span>TeamHub · Internal employee platform · © {new Date().getFullYear()}</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-ink-secondary">
          <a href="#help" className="hover:text-ink">
            Help centre
          </a>
          <a href="#privacy" className="hover:text-ink">
            Privacy
          </a>
          <a href="#security" className="hover:text-ink">
            Security
          </a>
          <span className="flex items-center gap-1.5 text-ink-muted">
            <span className="h-2 w-2 rounded-full bg-accent-green" aria-hidden /> All systems operational
          </span>
        </div>
      </div>
    </footer>
  );
}
