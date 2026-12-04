import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { Search, Star, Plus } from 'lucide-react';
import { useLab } from '../hooks/use-lab';
import { CATEGORIES } from '../lib/models';
import { putCharacter } from '../lib/storage';
import { useSeo, PageHeader, TextInput, Select, EmptyState, Notice, CategoryChip, fmtDate, NavLinkBtn } from '../components/kit';
import { Sigil } from '../components/sigil';

export default function Characters() {
  useSeo('My characters', 'Search, filter, sort and favorite every character in your Comic Lab universe.');
  const { data, commit } = useLab();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [sort, setSort] = useState('newest');
  const [favOnly, setFavOnly] = useState(false);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const r = data.characters.filter((c) =>
      (cat === 'all' || c.category === cat) && (!favOnly || c.favorite) &&
      (!s || [c.name, c.alias, c.input.concept, c.species].some((v) => v.toLowerCase().includes(s))));
    return [...r].sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : sort === 'oldest' ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt));
  }, [data.characters, q, cat, sort, favOnly]);
  const cats = Array.from(new Set([...CATEGORIES, ...data.characters.map((c) => c.category)]));
  const [favErr, setFavErr] = useState(false);
  const toggleFav = (id: string) => setFavErr(!commit((d) => {
    const c = d.characters.find((x) => x.id === id);
    return c ? putCharacter(d, { ...c, favorite: !c.favorite }, c.favorite ? 'Removed from favorites' : 'Marked favorite') : d;
  }));

  return (
    <div>
      <PageHeader eyebrow={`${data.characters.length} in the collection`} title="My characters" actions={<NavLinkBtn href="/create" primary testid="button-new-character"><Plus className="h-4 w-4" />New character</NavLinkBtn>}>
        Every odd soul you have invented, waiting for their next chapter.
      </PageHeader>
      {data.characters.length === 0 ? (
        <EmptyState title="The specimen shelves are empty" art={<Sigil name="empty" category="Mysterious Creature" size={110} />}
          action={<><NavLinkBtn href="/create" primary>Create your first character</NavLinkBtn><NavLinkBtn href="/inspiration">Browse inspiration</NavLinkBtn></>}>
          Characters you create are saved here, in this browser, so you can return to them, edit them and write their stories.
        </EmptyState>
      ) : (
        <>
          <div className="panel mb-6 grid gap-3 p-4 md:grid-cols-[1fr_200px_180px_auto]">
            <div className="relative">
              <label htmlFor="search" className="sr-only">Search characters</label>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <TextInput id="search" type="search" className="pl-9" placeholder="Search by name, alias or concept" value={q} onChange={(e) => setQ(e.target.value)} data-testid="input-search" />
            </div>
            <div><label htmlFor="cat" className="sr-only">Filter by category</label>
              <Select id="cat" value={cat} onChange={(e) => setCat(e.target.value)} data-testid="select-filter"><option value="all">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}</Select></div>
            <div><label htmlFor="sort" className="sr-only">Sort</label>
              <Select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} data-testid="select-sort"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name A to Z</option></Select></div>
            <button className={`btn ${favOnly ? 'btn-violet' : ''}`} aria-pressed={favOnly} onClick={() => setFavOnly((f) => !f)} data-testid="button-fav-filter"><Star className="h-4 w-4" />Favorites</button>
          </div>
          {favErr && <div className="mb-4"><Notice>The favorite could not be saved.</Notice></div>}
          {list.length === 0 ? (
            <EmptyState title="Nobody matches" action={<button className="btn" onClick={() => { setQ(''); setCat('all'); setFavOnly(false); }}>Clear filters</button>}>Try a different search or category.</EmptyState>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((c, i) => (
                <li key={c.id} className="panel rise group relative flex flex-col p-5 transition-transform hover:-translate-y-1" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }} data-testid={`card-character-${c.id}`}>
                  <div className="flex items-start justify-between">
                    <Sigil name={c.name} category={c.category} size={72} />
                    <button className="btn btn-ghost btn-sm relative z-10" onClick={() => toggleFav(c.id)} aria-pressed={c.favorite} aria-label={c.favorite ? `Unfavorite ${c.name}` : `Favorite ${c.name}`} data-testid={`button-fav-${c.id}`}>
                      <Star className="h-5 w-5" style={c.favorite ? { fill: 'hsl(var(--orange))', color: 'hsl(var(--orange))' } : undefined} />
                    </button>
                  </div>
                  <div className="mt-3"><CategoryChip category={c.category} /></div>
                  <h2 className="display mt-3 text-xl font-bold">
                    <Link href={`/characters/${c.id}`} className="after:absolute after:inset-0" data-testid={`link-character-${c.id}`}>{c.name}</Link>
                  </h2>
                  <p className="text-sm text-muted-foreground">{c.alias}</p>
                  <p className="mt-3 line-clamp-3 flex-1 text-sm">{c.input.concept}</p>
                  <p className="eyebrow mt-4">Created {fmtDate(c.createdAt)} · v{c.history.length || 1}</p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
