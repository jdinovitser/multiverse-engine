import { useMemo, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Check, CheckCircle2, Copy, GitFork, MoreHorizontal, Pencil, RotateCcw, Star, Trash2, Upload } from 'lucide-react';
import {
  saveMultiverseProject, useDuplicateMultiverseProject, useGetMultiverseIdentity, useListAllMultiverseImages, useListMultiverseProjects, useUpdateMultiverseProject,
  type MultiverseProject,
} from '@workspace/api-client-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@workspace/creative-platform-react/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@workspace/creative-platform-react/components/ui/dialog';
import { useToast } from '@workspace/creative-platform-react/hooks/use-toast';
import { levelName, loadSessions, timeAgo, usePageMeta, type ExplorationSession } from '@workspace/creative-platform-react/lib/engine';
import { usePrefs } from '@workspace/creative-platform-react/lib/prefs';
import { StaticPlate, WorldArt } from '@workspace/creative-platform-react/components/world-art';
import { ListenButton } from '@workspace/creative-platform-react/components/storyteller/listen-button';
import { LIST_QUERY, asSession, errorMessage, invalidateMultiverse, leadPossibility, modeName, newestReadyByProject, projectHref, sessionStats } from '@workspace/creative-platform-react/lib/projects';

const TABS = ['continue', 'creations', 'discoveries', 'favorites', 'progress', 'trash', 'import'] as const;
type Tab = (typeof TABS)[number];
const TAB_LABEL: Record<Tab, string> = { continue: 'Continue', creations: 'Creations', discoveries: 'Discoveries', favorites: 'Favorites', progress: 'Progress', trash: 'Trash', import: 'Browser saves' };
const IMPORT_KEY = 'multiverse-engine:imported-local';

function readImported(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(IMPORT_KEY) ?? '{}'); } catch { return {}; }
}

export default function MultiversePage() {
  usePageMeta('My Multiverse', 'Every world you opened, kept: continue, revisit creations and discoveries, track milestones.');
  const [tab, setTab] = useState<Tab>(() => {
    const t = new URLSearchParams(window.location.search).get('tab') as Tab | null;
    return t && TABS.includes(t) ? t : 'continue';
  });
  const live = useListMultiverseProjects(undefined, { query: { ...LIST_QUERY } });
  const trash = useListMultiverseProjects({ trash: true }, { query: { ...LIST_QUERY } });
  const images = useListAllMultiverseImages({ query: { ...LIST_QUERY } });
  const identity = useGetMultiverseIdentity({ query: { staleTime: 60_000 } });
  const art = useMemo(() => newestReadyByProject(images.data), [images.data]);
  const projects = useMemo(() => (live.data ?? []).filter((p) => !p.deletedAt).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [live.data]);
  const trashed = useMemo(() => (trash.data ?? []).filter((p) => p.deletedAt), [trash.data]);
  const featured = projects[0];

  return (
    <div>
      <section className="relative overflow-hidden">
        <StaticPlate k="ocean" className="absolute inset-0 opacity-45" showLabel={false} />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
        <div className="relative mx-auto max-w-7xl px-5 pt-16 pb-12">
          <p className="kicker text-[hsl(var(--tide))]">Destination III · the archive</p>
          <h1 className="display-xl mt-4 text-6xl md:text-8xl">My Multiverse</h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            {projects.length ? `${projects.length} world${projects.length === 1 ? '' : 's'} kept for you.` : 'Nothing kept yet.'} Saved on our server against an anonymous cookie in this browser.
            Clearing cookies or switching browsers means we cannot recognise you, so these would be out of reach.
          </p>
          {identity.data && !identity.data.ready && <p className="mt-2 text-sm text-destructive">Your browser identity is not ready. Saving may fail until cookies are allowed.</p>}
          <nav className="mt-10 flex gap-1 overflow-x-auto -mx-1 px-1 pb-1" role="tablist" aria-label="My Multiverse sections">
            {TABS.map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`shrink-0 rounded-full px-4 py-2 text-sm transition-colors ${tab === t ? 'bg-[hsl(var(--brass))] text-primary-foreground' : 'border text-muted-foreground hover:text-foreground'}`} data-testid={`tab-${t}`}>
                {TAB_LABEL[t]}{t === 'trash' && trashed.length ? ` ${trashed.length}` : ''}
              </button>
            ))}
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 pb-10" role="tabpanel">
        {(live.isError || trash.isError) && (
          <div role="alert" className="mb-6 rounded-xl border border-destructive/60 p-4 flex justify-between gap-4 text-sm">
            {errorMessage(live.error ?? trash.error, 'Your worlds could not be loaded.')}
            <button className="underline" onClick={() => { live.refetch(); trash.refetch(); }} data-testid="button-retry">Retry</button>
          </div>
        )}
        {live.isLoading ? <SkeletonGrid /> : (
          <>
            {tab === 'continue' && (
              <>
                {featured && <Featured p={featured} src={art.get(featured.id)?.url} />}
                <Grid items={projects.filter((p) => p.status === 'in-progress' && p.id !== featured?.id)} art={art} empty="Every world here is complete. Open a new door, or reopen a finished one." />
              </>
            )}
            {tab === 'creations' && <Grid items={projects} art={art} empty="Your creations will gather here as a gallery." />}
            {tab === 'discoveries' && <Discoveries projects={projects} art={art} />}
            {tab === 'favorites' && <Favorites projects={projects} art={art} />}
            {tab === 'progress' && <Progress projects={projects} images={(images.data ?? []).filter((i) => i.status === 'ready').length} />}
            {tab === 'trash' && (trash.isLoading ? <SkeletonGrid /> : <Grid items={trashed} art={art} trash empty="Trash is empty. Trashed worlds can be restored here." />)}
            {tab === 'import' && <ImportPanel />}
          </>
        )}
        <Preferences />
      </div>
    </div>
  );
}

function SkeletonGrid() {
  return <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{[0, 1, 2].map((i) => <div key={i} className="shimmer rounded-2xl aspect-[4/3]" />)}</div>;
}

function Featured({ p, src }: { p: MultiverseProject; src?: string | null }) {
  const s = asSession(p.session);
  const lead = leadPossibility(s);
  const st = sessionStats(s);
  return (
    <article className="mt-6 grid lg:grid-cols-[1.3fr_1fr] gap-0 overflow-hidden rounded-3xl border border-[hsl(var(--brass)/0.3)] bg-card/60 reveal" data-testid={`card-featured-${p.id}`}>
      <WorldArt seed={p.id + (lead?.title ?? '')} title={p.title} src={src} className="min-h-[260px] lg:min-h-[380px]" showLabel />
      <div className="p-7 md:p-10 flex flex-col">
        <p className="kicker text-[hsl(var(--brass))]">Most recent · {modeName(p.mode)} · {timeAgo(p.updatedAt)}</p>
        <h2 className="mt-3 font-display text-4xl md:text-5xl leading-none">{p.title}</h2>
        {lead && <p className="mt-4 text-muted-foreground line-clamp-3">{lead.title}: {lead.twist}</p>}
        <dl className="mt-6 grid grid-cols-3 gap-3 text-sm">
          <div><dt className="kicker !text-[0.56rem] text-muted-foreground">Worlds</dt><dd className="font-display text-2xl">{st.worlds}</dd></div>
          <div><dt className="kicker !text-[0.56rem] text-muted-foreground">Branches</dt><dd className="font-display text-2xl">{st.branches}</dd></div>
          <div><dt className="kicker !text-[0.56rem] text-muted-foreground">Revision</dt><dd className="font-display text-2xl">{p.revision}</dd></div>
        </dl>
        <div className="mt-auto pt-8 flex flex-wrap gap-2">
          <Link href={projectHref(p)} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-primary-foreground" data-testid="link-featured-continue">Continue <ArrowUpRight size={16} /></Link>
          <ProjectMenu p={p} />
        </div>
      </div>
    </article>
  );
}

function Grid({ items, art, empty, trash }: { items: MultiverseProject[]; art: Map<string, { url: string | null }>; empty: string; trash?: boolean }) {
  if (!items.length) {
    return (
      <div className="mt-10 rounded-3xl border border-dashed p-10 grid md:grid-cols-[160px_1fr] gap-8 items-center">
        <WorldArt seed={`empty-${empty}`} className="arch aspect-[3/4]" showLabel={false} />
        <div>
          <p className="font-display text-3xl">{empty}</p>
          {!trash && <div className="mt-5 flex gap-3"><Link href="/explore" className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground">Explore</Link><Link href="/create" className="rounded-full border px-5 py-2.5 text-sm">Create</Link></div>}
        </div>
      </div>
    );
  }
  return (
    <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p, i) => <ProjectTile key={p.id} p={p} src={art.get(p.id)?.url} index={i} trash={trash} />)}
    </ul>
  );
}

function ProjectTile({ p, src, index, trash }: { p: MultiverseProject; src?: string | null; index: number; trash?: boolean }) {
  const s = asSession(p.session);
  const lead = leadPossibility(s);
  const st = sessionStats(s);
  return (
    <li className="reveal group rounded-2xl border bg-card/50 overflow-hidden flex flex-col" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }} data-testid={`card-project-${p.id}`}>
      <div className="relative">
        <WorldArt seed={p.id + (lead?.title ?? '')} title={p.title} src={src} className={`aspect-[4/3] ${trash ? 'grayscale opacity-60' : ''}`} imgClassName="transition-transform duration-700 group-hover:scale-105" showLabel />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className="plate-label">{modeName(p.mode)}{s?.input.mode === 'make-it-weird' ? ` · ${levelName(s.input.weirdness ?? 1)}` : ''}</span>
          {p.status === 'completed' && <span className="plate-label !text-[hsl(var(--jade))]">Complete</span>}
        </div>
        {p.favorite && <Star size={18} className="absolute top-3 right-3 fill-[hsl(var(--brass))] text-[hsl(var(--brass))]" aria-label="Favorite" />}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-display text-2xl leading-tight line-clamp-2" data-testid={`text-project-title-${p.id}`}>{p.title}</h3>
        {s && <p className="mt-2 text-sm text-muted-foreground line-clamp-1">{s.possibilities.slice(0, 3).map((x) => x.title).join(' · ')}</p>}
        <p className="mt-3 kicker !text-[0.58rem] text-muted-foreground">
          {st.worlds} worlds · started {new Date(p.createdAt).toLocaleDateString()} · {trash && p.deletedAt ? `trashed ${timeAgo(p.deletedAt)}` : `updated ${timeAgo(p.updatedAt)}`}
        </p>
        <div className="mt-auto pt-5 flex items-center gap-2">
          {!trash && <Link href={projectHref(p)} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground" data-testid={`link-continue-${p.id}`}>{p.status === 'completed' ? 'Revisit' : 'Continue'} <ArrowUpRight size={14} /></Link>}
          <ProjectMenu p={p} trash={trash} />
        </div>
      </div>
    </li>
  );
}

export function ProjectMenu({ p, trash }: { p: MultiverseProject; trash?: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, go] = useLocation();
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(p.title);
  const update = useUpdateMultiverseProject();
  const duplicate = useDuplicateMultiverseProject();
  const busy = update.isPending || duplicate.isPending;

  const patch = (data: { title?: string; status?: 'in-progress' | 'completed'; favorite?: boolean; deleted?: boolean }, done: string) =>
    update.mutate({ id: p.id, data: { expectedRevision: p.revision, ...data } }, {
      onSuccess: () => { invalidateMultiverse(qc); toast({ title: done }); setRenaming(false); },
      onError: (e) => { invalidateMultiverse(qc); toast({ title: 'Not changed', description: errorMessage(e), variant: 'destructive' }); },
    });
  const dup = (open: boolean) => duplicate.mutate({ id: p.id, data: {} }, {
    onSuccess: (np) => { invalidateMultiverse(qc); toast({ title: open ? 'Variation opened' : 'Duplicated', description: np.title }); if (open) go(projectHref(np)); },
    onError: (e) => toast({ title: 'Could not duplicate', description: errorMessage(e), variant: 'destructive' }),
  });

  if (trash) {
    return (
      <button disabled={busy} onClick={() => patch({ deleted: false }, 'Restored from trash')} className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm hover:border-[hsl(var(--jade))] disabled:opacity-50" data-testid={`button-untrash-${p.id}`}>
        <RotateCcw size={14} /> Restore
      </button>
    );
  }
  return (
    <>
      <button onClick={() => patch({ favorite: !p.favorite }, p.favorite ? 'Removed from favorites' : 'Added to favorites')} disabled={busy} aria-pressed={p.favorite} aria-label={p.favorite ? 'Unfavorite world' : 'Favorite world'} className="p-2 rounded-full border hover:border-[hsl(var(--brass))]" data-testid={`button-favorite-project-${p.id}`}>
        <Star size={15} className={p.favorite ? 'fill-[hsl(var(--brass))] text-[hsl(var(--brass))]' : ''} />
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button disabled={busy} aria-label="More actions" className="p-2 rounded-full border hover:border-[hsl(var(--brass))]" data-testid={`button-menu-${p.id}`}><MoreHorizontal size={15} /></button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem onSelect={() => { setName(p.title); setRenaming(true); }} data-testid={`menu-rename-${p.id}`}><Pencil size={14} className="mr-2" /> Rename</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => dup(true)} data-testid={`menu-variation-${p.id}`}><GitFork size={14} className="mr-2" /> New variation</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => dup(false)} data-testid={`menu-duplicate-${p.id}`}><Copy size={14} className="mr-2" /> Duplicate</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => patch({ status: p.status === 'completed' ? 'in-progress' : 'completed' }, p.status === 'completed' ? 'Reopened' : 'Marked complete')} data-testid={`menu-status-${p.id}`}>
            {p.status === 'completed' ? <><RotateCcw size={14} className="mr-2" /> Reopen</> : <><CheckCircle2 size={14} className="mr-2" /> Mark complete</>}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => patch({ deleted: true }, 'Moved to trash. Restore it from Trash any time.')} className="text-destructive" data-testid={`menu-trash-${p.id}`}><Trash2 size={14} className="mr-2" /> Move to trash</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={renaming} onOpenChange={setRenaming}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-display text-3xl">Rename this world</DialogTitle><DialogDescription>Names help you find it again in the journal.</DialogDescription></DialogHeader>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const t = name.trim(); if (t && t !== p.title) patch({ title: t.slice(0, 200) }, 'Renamed'); }}>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={200} autoFocus aria-label="World name" className="flex-1 rounded-lg border bg-transparent px-3 py-2" data-testid="input-rename" />
            <button type="submit" disabled={!name.trim() || update.isPending} className="rounded-lg bg-primary px-4 text-primary-foreground disabled:opacity-50" data-testid="button-confirm-rename">Save</button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Discoveries({ projects, art }: { projects: MultiverseProject[]; art: Map<string, { url: string | null }> }) {
  const items = projects.flatMap((p) => (asSession(p.session)?.possibilities ?? []).filter((x) => x.parentIds.length > 0).map((x) => ({ x, p })))
    .slice(0, 48);
  if (!items.length) return <Grid items={[]} art={art} empty="Branch, mutate or splice a world and each discovery is collected here." />;
  return (
    <ul className="mt-8 columns-1 sm:columns-2 lg:columns-3 gap-6 [&>li]:mb-6">
      {items.map(({ x, p }, i) => (
        <li key={p.id + x.id} className="break-inside-avoid reveal" style={{ animationDelay: `${Math.min(i, 9) * 50}ms` }}>
          <Link href={projectHref(p)} className="group block rounded-2xl border bg-card/50 overflow-hidden" data-testid={`link-discovery-${x.id}`}>
            <WorldArt seed={x.id + x.title} title={x.title} className={i % 3 === 0 ? 'aspect-[4/5]' : 'aspect-[4/3]'} imgClassName="transition-transform duration-700 group-hover:scale-105" showLabel />
            <div className="p-5">
              <p className="kicker !text-[0.58rem] text-[hsl(var(--jade))]">{x.operation} · from {p.title}</p>
              <p className="mt-2 font-display text-2xl leading-tight">{x.title}</p>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{x.twist}</p>
            </div>
          </Link>
          <div className="mt-2"><ListenButton p={x} projectId={p.id} saved variant="quiet" label="Listen" /></div>
        </li>
      ))}
    </ul>
  );
}

function Favorites({ projects, art }: { projects: MultiverseProject[]; art: Map<string, { url: string | null }> }) {
  const favProjects = projects.filter((p) => p.favorite);
  const favWorlds = projects.flatMap((p) => { const s = asSession(p.session); return (s?.possibilities ?? []).filter((x) => s!.favorites.includes(x.id)).map((x) => ({ x, p })); });
  return (
    <div className="mt-8 space-y-14">
      <section><h2 className="text-3xl">Favorite worlds <span className="font-mono text-base text-muted-foreground">({favProjects.length})</span></h2><Grid items={favProjects} art={art} empty="Star a world from its menu to keep it close." /></section>
      <section>
        <h2 className="text-3xl">Starred possibilities <span className="font-mono text-base text-muted-foreground">({favWorlds.length})</span></h2>
        {favWorlds.length === 0 ? <p className="mt-4 text-muted-foreground">Star a door inside any world and it will gather here.</p> : (
          <ul className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favWorlds.map(({ x, p }) => (
              <li key={p.id + x.id}><Link href={projectHref(p)} className="group block" data-testid={`link-fav-${x.id}`}>
                <WorldArt seed={x.id + x.title} title={x.title} className="arch aspect-[3/4] border" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                <p className="mt-3 font-display text-xl leading-tight">{x.title}</p>
                <p className="kicker !text-[0.56rem] text-muted-foreground mt-1">in {p.title}</p>
              </Link>
              <div className="mt-2"><ListenButton p={x} projectId={p.id} saved variant="quiet" label="Listen" /></div></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Progress({ projects, images }: { projects: MultiverseProject[]; images: number }) {
  const sessions = projects.map((p) => asSession(p.session));
  const sum = (k: keyof ReturnType<typeof sessionStats>) => sessions.reduce((a, s) => a + sessionStats(s)[k], 0);
  const modes = new Set(projects.map((p) => p.mode)).size;
  const favs = sum('favorites') + projects.filter((p) => p.favorite).length;
  const milestones = [
    { name: 'First threshold', note: 'Keep your first world', have: projects.length, need: 1 },
    { name: 'Both sides of the door', note: 'Keep a world from Explore and from Create', have: modes, need: 2 },
    { name: 'Cartographer', note: 'Map twenty-five worlds in total', have: sum('worlds'), need: 25 },
    { name: 'Branch walker', note: 'Reach ten worlds by branching or mutating', have: sum('branches'), need: 10 },
    { name: 'Splicer', note: 'Splice two ideas into one', have: sum('splices'), need: 1 },
    { name: 'Archivist', note: 'Mark three checkpoints', have: sum('checkpoints'), need: 3 },
    { name: 'Collector', note: 'Keep five favorites', have: favs, need: 5 },
    { name: 'Closing the door', note: 'Mark a world complete', have: projects.filter((p) => p.status === 'completed').length, need: 1 },
  ];
  const unlocked = milestones.filter((m) => m.have >= m.need).length;
  return (
    <div className="mt-8">
      <dl className="grid grid-cols-2 md:grid-cols-5 gap-px bg-border rounded-2xl overflow-hidden border">
        {[['Worlds kept', projects.length], ['Possibilities mapped', sum('worlds')], ['Discoveries', sum('branches')], ['Checkpoints', sum('checkpoints')], ['Saved images', images]].map(([k, v]) => (
          <div key={k} className="bg-card p-5"><dt className="kicker !text-[0.58rem] text-muted-foreground">{k}</dt><dd className="mt-1 font-display text-4xl" data-testid={`stat-${String(k).toLowerCase().replace(/\s/g, '-')}`}>{v}</dd></div>
        ))}
      </dl>
      <h2 className="mt-14 text-3xl">Milestones <span className="font-mono text-base text-muted-foreground">{unlocked} of {milestones.length}</span></h2>
      <p className="mt-1 text-sm text-muted-foreground">Counted from your kept worlds, nothing else.</p>
      <ul className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {milestones.map((m) => {
          const ok = m.have >= m.need;
          return (
            <li key={m.name} className={`rounded-2xl border overflow-hidden ${ok ? 'border-[hsl(var(--brass)/0.5)]' : ''}`} data-testid={`milestone-${m.name.toLowerCase().replace(/\s/g, '-')}`}>
              <WorldArt seed={`milestone-${m.name}`} className={`aspect-[16/10] ${ok ? '' : 'grayscale opacity-35'}`} />
              <div className="p-4">
                <p className="flex items-center gap-2 font-display text-xl">{ok && <Check size={16} className="text-[hsl(var(--jade))]" />}{m.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{m.note}</p>
                <p className="mt-2 kicker !text-[0.58rem]">{ok ? 'Unlocked' : `${Math.min(m.have, m.need)} of ${m.need}`}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ImportPanel() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [state] = useState(() => { try { return { list: loadSessions(), error: null as string | null }; } catch (e) { return { list: [] as ExplorationSession[], error: e instanceof Error ? e.message : 'Browser saves could not be read.' }; } });
  const [imported, setImported] = useState(readImported);
  const [busy, setBusy] = useState<string | null>(null);

  const doImport = async (s: ExplorationSession) => {
    setBusy(s.id);
    const id = crypto.randomUUID();
    try {
      const p = await saveMultiverseProject(id, {
        title: (s.title || s.input.text).slice(0, 200), mode: s.input.mode, session: { ...s, id } as unknown as Record<string, unknown>,
        expectedRevision: 0, action: 'imported', mutationId: crypto.randomUUID(),
      });
      const next = { ...readImported(), [s.id]: p.id };
      try { localStorage.setItem(IMPORT_KEY, JSON.stringify(next)); } catch { /* mapping is a convenience only */ }
      setImported(next);
      invalidateMultiverse(qc);
      toast({ title: 'Imported', description: `${p.title}. The browser copy is untouched.` });
    } catch (e) {
      toast({ title: 'Import failed', description: errorMessage(e), variant: 'destructive' });
    } finally { setBusy(null); }
  };

  return (
    <div className="mt-8">
      <p className="max-w-2xl text-muted-foreground">Sessions saved by the earlier, browser-only version live in this browser's local storage. Import copies them into your multiverse. Originals are never deleted.</p>
      {state.error && <p role="alert" className="mt-4 text-destructive text-sm">{state.error}</p>}
      {state.list.length === 0 ? <p className="mt-8 font-display text-2xl">No browser-only saves found here.</p> : (
        <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {state.list.map((s) => {
            const done = imported[s.id];
            return (
              <li key={s.id} className="rounded-2xl border bg-card/50 overflow-hidden" data-testid={`card-local-${s.id}`}>
                <WorldArt seed={s.id + s.input.text} title={s.input.text} className="aspect-[16/9]" showLabel />
                <div className="p-5">
                  <p className="kicker !text-[0.58rem] text-muted-foreground">{modeName(s.input.mode)} · {s.possibilities.length} worlds · {timeAgo(s.updatedAt)}</p>
                  <p className="mt-2 font-display text-2xl leading-tight">"{s.input.text}"</p>
                  <button disabled={!!busy} onClick={() => doImport(s)} className="mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:border-[hsl(var(--brass))] disabled:opacity-50" data-testid={`button-import-${s.id}`}>
                    <Upload size={14} /> {busy === s.id ? 'Importing...' : done ? 'Import another copy' : 'Import'}
                  </button>
                  {done && <p className="mt-2 text-xs text-[hsl(var(--jade))]">Already imported once.</p>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Preferences() {
  const { prefs, update, error } = usePrefs();
  return (
    <section className="mt-20 max-w-2xl" aria-labelledby="pref-h">
      <h2 id="pref-h" className="text-3xl">Preferences</h2>
      <div className="mt-6 space-y-4">
        <label className="flex items-center justify-between gap-6 p-4 rounded-xl border">
          <span><span className="block">Calm motion</span><span className="text-sm text-muted-foreground">Stills portals, motes and drifting. Your system reduced-motion setting is always honoured.</span></span>
          <input type="checkbox" className="h-5 w-5 accent-[hsl(var(--primary))]" checked={prefs.calmMotion} onChange={(e) => update({ calmMotion: e.target.checked })} data-testid="checkbox-calm-motion" />
        </label>
        <div className="p-4 rounded-xl border">
          <span className="block">Default weirdness</span>
          <div role="radiogroup" className="mt-3 flex flex-wrap gap-2">
            {([1, 2, 3] as const).map((l) => (
              <button key={l} role="radio" aria-checked={prefs.defaultWeirdness === l} onClick={() => update({ defaultWeirdness: l })} className={`px-4 py-2 rounded-full text-sm border ${prefs.defaultWeirdness === l ? 'bg-primary text-primary-foreground border-primary' : ''}`} data-testid={`button-pref-level-${l}`}>{levelName(l)}</button>
            ))}
          </div>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </div>
    </section>
  );
}
