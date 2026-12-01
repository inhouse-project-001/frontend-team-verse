/** Decorative blurred colour orbs behind page content (Figma "Glow orb" layers). */
export function GlowBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
      <div className="absolute -left-40 top-24 h-[520px] w-[520px] rounded-full bg-accent-blue/25 blur-[130px]" />
      <div className="absolute -right-32 top-72 h-[600px] w-[600px] rounded-full bg-accent-purple/25 blur-[140px]" />
      <div className="absolute bottom-0 left-1/4 h-[480px] w-[480px] rounded-full bg-accent-magenta/15 blur-[140px]" />
    </div>
  );
}
