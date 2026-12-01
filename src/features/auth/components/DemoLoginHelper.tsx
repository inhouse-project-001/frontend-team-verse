import { Button } from '@/components/ui/Button';
import { DEMO_ACCOUNTS } from '@/services/mock/demoAccounts';

/** Prototype-only shortcut (mirrors the "Prototype demo" row in the Figma login screen). */
export default function DemoLoginHelper({ onPick, disabled }: { onPick: (a: { email: string; password: string }) => void; disabled?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1 rounded-md border border-dashed border-white/15 bg-white/[0.03] px-3 py-1.5 text-small text-ink-muted" data-testid="demo-helper">
      <span>Prototype demo:</span>
      {DEMO_ACCOUNTS.map((a) => (
        <Button key={a.email} variant="ghost" size="sm" onClick={() => onPick(a)} disabled={disabled}>
          Sign in as {a.label}
        </Button>
      ))}
    </div>
  );
}
