import { useMemo, useState } from 'react';
import { comparePossibilities, type Possibility } from '../lib/engine';

export function ComparePanel({ items, lab, initial, value, onChange }: { items: Possibility[]; lab?: boolean; initial?: [string, string]; value?: [string, string]; onChange?: (pair: [string, string]) => void }) {
  const has = (id?: string) => !!id && items.some((p) => p.id === id);
  const [la, setLa] = useState(initial?.[0] ?? items[0]?.id ?? '');
  const [lb, setLb] = useState(initial?.[1] ?? items[1]?.id ?? '');
  // Controlled when value is given; deleted IDs fall back to the first available worlds.
  const a = value ? (has(value[0]) ? value[0] : items[0]?.id ?? '') : la;
  const b = value ? (has(value[1]) ? value[1] : items.find((p) => p.id !== a)?.id ?? '') : lb;
  const setA = (id: string) => { if (value) onChange?.([id, b]); else { setLa(id); onChange?.([id, lb]); } };
  const setB = (id: string) => { if (value) onChange?.([a, id]); else { setLb(id); onChange?.([la, id]); } };
  const first = items.find((p) => p.id === a);
  const second = items.find((p) => p.id === b);
  const rows = useMemo(() => (first && second && first.id !== second.id ? comparePossibilities(first, second) : []), [first, second]);

  if (items.length < 2) return <p className="text-muted-foreground text-sm">{lab ? 'Create at least two ideas to compare them side by side.' : 'Open at least two worlds to compare them side by side.'}</p>;
  const sel = `w-full bg-card rounded-lg px-3 py-2.5 text-sm ${lab ? 'border-2 border-border' : 'border'}`;
  return (
    <div>
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="block">
          <span className="kicker text-muted-foreground">{lab ? 'First idea' : 'Left'}</span>
          <select className={sel} value={a} onChange={(e) => setA(e.target.value)} data-testid="select-compare-first">
            {items.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="kicker text-muted-foreground">{lab ? 'Second idea' : 'Right'}</span>
          <select className={sel} value={b} onChange={(e) => setB(e.target.value)} data-testid="select-compare-second">
            {items.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </label>
      </div>
      {a === b ? (
        <p className="mt-6 text-sm text-muted-foreground">{lab ? 'Pick two different ideas to compare.' : 'Pick two different worlds. A world compared with itself is just a mirror.'}</p>
      ) : (
        <dl className="mt-6 divide-y" data-testid="table-compare">
          {rows.map((r) => (
            <div key={r.dimension} className="grid md:grid-cols-[140px_1fr_1fr] gap-2 md:gap-6 py-4">
              <dt className="kicker text-primary pt-1">{r.dimension}</dt>
              <dd className="text-sm leading-relaxed">{r.first}</dd>
              <dd className="text-sm leading-relaxed text-muted-foreground md:text-foreground md:border-l md:pl-6">{r.second}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
