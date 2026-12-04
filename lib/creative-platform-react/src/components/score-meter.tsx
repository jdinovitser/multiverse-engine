export function ScoreMeter({ label, value, testId }: { label: string; value: number; testId?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="flex items-center gap-2 min-w-0" data-testid={testId}>
      <span className="kicker !text-[0.6rem] text-muted-foreground w-16 shrink-0">{label}</span>
      <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden" role="meter" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full origin-left transition-transform duration-700" style={{ background: 'hsl(var(--tone, var(--primary)))', transform: `scaleX(${v / 100})` }} />
      </div>
      <span className="font-mono text-xs tabular-nums w-7 text-right">{v}</span>
    </div>
  );
}
