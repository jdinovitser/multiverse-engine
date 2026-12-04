import { useMemo, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Shuffle, ArrowRight } from 'lucide-react';
import { INSPIRATIONS } from '../lib/engine';
import { useSeo, PageHeader, CategoryChip } from '../components/kit';
import { Sigil } from '../components/sigil';

export default function Inspiration() {
  useSeo('Inspiration', 'Strange monsters, unlikely heroes and ridiculous villain motivations: pick a starting point and make it yours.');
  const [, navigate] = useLocation();
  const groups = useMemo(() => Array.from(new Set(INSPIRATIONS.map((i) => i.group))), []);
  const [group, setGroup] = useState<string>('all');
  const items = INSPIRATIONS.map((x, index) => ({ ...x, index })).filter((x) => group === 'all' || x.group === group);
  return (
    <div>
      <PageHeader eyebrow="Discovery" title="Steal an idea. Make it yours."
        actions={<button className="btn btn-primary" onClick={() => navigate(`/create?inspiration=${Math.floor(Math.random() * INSPIRATIONS.length)}`)} data-testid="button-random-inspiration"><Shuffle className="h-4 w-4" />Random starting point</button>}>
        Choose any idea to open it in the character studio, prefilled and fully editable.
      </PageHeader>
      <div role="tablist" aria-label="Inspiration categories" className="mb-8 flex gap-2 overflow-x-auto pb-2">
        {['all', ...groups].map((g) => (
          <button key={g} role="tab" aria-selected={group === g} onClick={() => setGroup(g)} className={`btn btn-sm shrink-0 ${group === g ? 'btn-violet' : ''}`} data-testid={`tab-${g}`}>{g === 'all' ? 'Everything' : g}</button>
        ))}
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((x, i) => (
          <li key={x.index} className="panel rise group relative flex flex-col p-5 transition-transform hover:-translate-y-1" style={{ animationDelay: `${Math.min(i, 9) * 40}ms` }}>
            <div className="flex items-center justify-between"><CategoryChip category={x.category} /><Sigil name={x.title} category={x.category} size={44} /></div>
            <p className="eyebrow mt-4">{x.group}</p>
            <h2 className="display mt-1 text-xl font-bold">
              <Link href={`/create?inspiration=${x.index}`} className="after:absolute after:inset-0" data-testid={`link-inspiration-${x.index}`}>{x.title}</Link>
            </h2>
            <p className="prose-lab mt-2 flex-1 !text-base">{x.concept}</p>
            <p className="mt-4 flex items-center gap-1 text-sm font-semibold" style={{ color: 'hsl(var(--orange))' }}>Develop this character <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></p>
          </li>
        ))}
      </ul>
    </div>
  );
}
