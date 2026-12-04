import { useMemo, type KeyboardEvent } from 'react';
import type { ExplorationSession } from '../lib/engine';

const COLOR: Record<string, string> = { amber: 'hsl(var(--saffron))', teal: 'hsl(var(--lagoon))', violet: 'hsl(var(--orchid))' };

export function BranchMap({ session, selectedId, onSelect, lab }: { session: ExplorationSession; selectedId: string | null; onSelect: (id: string) => void; lab?: boolean }) {
  const layout = useMemo(() => {
    const ps = session.possibilities;
    const ids = new Set(ps.map((p) => p.id));
    const depth = new Map<string, number>();
    const getDepth = (id: string, guard = 0): number => {
      if (depth.has(id)) return depth.get(id)!;
      const p = ps.find((x) => x.id === id);
      const parents = (p?.parentIds ?? []).filter((x) => ids.has(x));
      const d = parents.length && guard < 50 ? Math.max(...parents.map((x) => getDepth(x, guard + 1))) + 1 : 0;
      depth.set(id, d);
      return d;
    };
    ps.forEach((p) => getDepth(p.id));
    const cols = new Map<number, string[]>();
    ps.forEach((p) => {
      const d = depth.get(p.id)!;
      cols.set(d, [...(cols.get(d) ?? []), p.id]);
    });
    const colW = 170, rowH = 64;
    const maxRows = Math.max(...[...cols.values()].map((c) => c.length), 1);
    const pos = new Map<string, { x: number; y: number }>();
    cols.forEach((list, d) => list.forEach((id, i) => pos.set(id, { x: 70 + d * colW, y: 40 + i * rowH + ((maxRows - list.length) * rowH) / 2 })));
    return { pos, width: 140 + (cols.size - 1) * colW + 60, height: 40 + maxRows * rowH };
  }, [session]);

  const key = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(id);
    }
  };

  return (
    <div className={`overflow-x-auto rounded-xl p-2 ${lab ? 'border-2 border-border bg-card' : 'border bg-card/40'}`} data-testid="branch-map">
      <svg width={layout.width} height={layout.height} role="tree" aria-label="Branch map of every world in this session">
        {session.possibilities.flatMap((p) =>
          p.parentIds.map((pid) => {
            const a = layout.pos.get(pid), b = layout.pos.get(p.id);
            if (!a || !b) return null;
            const mx = (a.x + b.x) / 2;
            return <path key={pid + p.id} d={`M${a.x} ${a.y} C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`} fill="none" stroke="hsl(var(--muted-foreground))" strokeOpacity="0.5" strokeWidth={lab ? 2 : 1} strokeDasharray={p.parentIds.length > 1 ? '4 4' : undefined} />;
          }),
        )}
        {session.possibilities.map((p) => {
          const at = layout.pos.get(p.id)!;
          const active = p.id === selectedId;
          return (
            <g key={p.id} transform={`translate(${at.x} ${at.y})`} role="treeitem" aria-selected={active} tabIndex={0} aria-label={`${p.title}, ${p.operation}`} onClick={() => onSelect(p.id)} onKeyDown={(e) => key(e, p.id)} className="cursor-pointer focus:outline-none [&:focus_.ring]:opacity-100" data-testid={`node-branch-${p.id}`}>
              <circle className="ring opacity-0" r="15" fill="none" stroke="hsl(var(--ring))" strokeWidth="2" />
              <path d="M-7 10 V-2 A7 7 0 0 1 7 -2 V10 Z" fill={active ? COLOR[p.theme] : 'hsl(var(--card))'} stroke={COLOR[p.theme] ?? 'hsl(var(--primary))'} strokeWidth="1.8" />
              <text y="28" textAnchor="middle" fontSize="11" fill="hsl(var(--foreground))" opacity={active ? 1 : 0.7}>
                {p.title.length > 22 ? p.title.slice(0, 21) + '...' : p.title}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
