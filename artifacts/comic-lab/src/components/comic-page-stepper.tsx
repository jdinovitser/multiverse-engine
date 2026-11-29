import { Minus, Plus } from 'lucide-react';

export function PageStepper({ value, onChange, id, testid, cover = true }: { value: number; onChange: (n: number) => void; id: string; testid: string; cover?: boolean }) {
  const set = (n: number) => onChange(Math.max(2, Math.min(12, Number.isFinite(n) ? Math.round(n) : 4)));
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="btn btn-sm" aria-label="Fewer pages" disabled={value <= 2} onClick={() => set(value - 1)}><Minus className="h-4 w-4" /></button>
      <input id={id} type="number" min={2} max={12} className="input !w-20 text-center" value={value} onChange={e => set(Number(e.target.value))} data-testid={testid} />
      <button type="button" className="btn btn-sm" aria-label="More pages" disabled={value >= 12} onClick={() => set(value + 1)}><Plus className="h-4 w-4" /></button>
      <span className="text-sm text-muted-foreground">{cover ? 'pages + cover' : 'new pages'}</span>
    </div>
  );
}
