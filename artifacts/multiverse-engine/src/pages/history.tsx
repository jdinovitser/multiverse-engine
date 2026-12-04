import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Columns2, Copy, EyeOff, History as HistoryIcon, RotateCcw, Search } from 'lucide-react';
import {
  getGetMultiverseProjectQueryKey, getListMultiverseVersionsQueryKey, useDeleteMultiverseActivity, useDuplicateMultiverseProject, useGetMultiverseProject,
  useListAllMultiverseImages, useListMultiverseActivity, useListMultiverseProjects, useListMultiverseVersions, useRestoreMultiverseVersion,
  type MultiverseActivity, type MultiverseVersion,
} from '@workspace/api-client-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@workspace/creative-platform-react/components/ui/dialog';
import { useToast } from '@workspace/creative-platform-react/hooks/use-toast';
import { usePageMeta, timeAgo } from '@workspace/creative-platform-react/lib/engine';
import { StaticPlate, WorldArt } from '@workspace/creative-platform-react/components/world-art';
import { ACTIVITY_LABEL, LIST_QUERY, activityLabel, asSession, dayKey, errorMessage, fmtTime, invalidateMultiverse, isConflict, newestReadyByProject, projectHref } from '@workspace/creative-platform-react/lib/projects';

const FILTERS = ['started', 'generated', 'explored', 'modified', 'variation', 'checkpoint', 'restored', 'imported', 'saved'];

export default function HistoryPage() {
  usePageMeta('History', 'A searchable journal of every world you opened, changed, and kept, with versions you can compare and restore.');
  const [q, setQ] = useState('');
  const [dq, setDq] = useState('');
  const [type, setType] = useState('');
  const [openProject, setOpenProject] = useState<string | null>(null);
  useEffect(() => { const t = setTimeout(() => setDq(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  const params = { ...(dq ? { q: dq.slice(0, 200) } : {}), ...(type ? { type } : {}) };
  const activity = useListMultiverseActivity(params, { query: { ...LIST_QUERY } });
  const projects = useListMultiverseProjects(undefined, { query: { ...LIST_QUERY } });
  const images = useListAllMultiverseImages({ query: { ...LIST_QUERY } });
  const art = useMemo(() => newestReadyByProject(images.data), [images.data]);
  const titles = useMemo(() => new Map((projects.data ?? []).map((p) => [p.id, p])), [projects.data]);
  const remove = useDeleteMultiverseActivity();
  const qc = useQueryClient();
  const { toast } = useToast();

  const groups = useMemo(() => {
    const g: { day: string; items: MultiverseActivity[] }[] = [];
    for (const a of [...(activity.data ?? [])].sort((x, y) => y.createdAt.localeCompare(x.createdAt))) {
      const d = dayKey(a.createdAt);
      if (g.at(-1)?.day === d) g.at(-1)!.items.push(a); else g.push({ day: d, items: [a] });
    }
    return g;
  }, [activity.data]);

  return (
    <div>
      <section className="relative overflow-hidden">
        <StaticPlate k="forest" className="absolute inset-0 opacity-30" showLabel={false} />
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 to-background" />
        <div className="relative mx-auto max-w-6xl px-5 pt-16 pb-10">
          <p className="kicker text-[hsl(var(--jade))]">The journal</p>
          <h1 className="display-xl mt-4 text-6xl md:text-8xl">Where you have been</h1>
          <p className="mt-4 max-w-xl text-muted-foreground">Every save is a version. Compare any two, restore an older one (newer versions stay), or start a fresh copy from it.</p>
          <div className="mt-8 flex flex-col md:flex-row gap-3">
            <label className="relative flex-1">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <span className="sr-only">Search the journal</span>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search worlds and moments" className="w-full rounded-full border bg-card/70 backdrop-blur pl-11 pr-4 py-3" data-testid="input-history-search" />
            </label>
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by activity" className="rounded-full border bg-card/70 px-4 py-3" data-testid="select-history-type">
              <option value="">Every kind of moment</option>
              {FILTERS.map((f) => <option key={f} value={f}>{ACTIVITY_LABEL[f]}</option>)}
            </select>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 pb-10">
        {activity.isLoading ? <div className="space-y-4 mt-6">{[0, 1, 2, 3].map((i) => <div key={i} className="shimmer h-24 rounded-2xl" />)}</div>
          : activity.isError ? <div role="alert" className="mt-6 rounded-xl border border-destructive/60 p-4 flex justify-between text-sm">{errorMessage(activity.error, 'The journal could not be loaded.')}<button className="underline" onClick={() => activity.refetch()} data-testid="button-retry-history">Retry</button></div>
          : groups.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-dashed p-10 text-center">
              <HistoryIcon className="mx-auto text-[hsl(var(--brass))]" />
              <p className="mt-4 font-display text-3xl">{dq || type ? 'No moments match.' : 'The journal is blank.'}</p>
              <p className="mt-2 text-muted-foreground">{dq || type ? 'Try a different word or filter.' : 'Open a world and every step is written here.'}</p>
              {!dq && !type && <Link href="/explore" className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground">Open a world</Link>}
            </div>
          ) : groups.map((g) => (
            <section key={g.day} className="mt-10" aria-label={g.day}>
              <h2 className="sticky top-16 z-10 bg-background/85 backdrop-blur py-2 kicker text-[hsl(var(--brass))]">{g.day}</h2>
              <ol className="mt-3 space-y-3">
                {g.items.map((a) => {
                  const p = titles.get(a.projectId);
                  return (
                    <li key={a.id} className="group grid grid-cols-[72px_1fr] md:grid-cols-[96px_1fr_auto] gap-4 items-center rounded-2xl border bg-card/40 p-3 pr-4" data-testid={`row-activity-${a.id}`}>
                      <WorldArt seed={a.projectId + (p?.title ?? a.title)} title={a.title} src={art.get(a.projectId)?.url} className="arch aspect-[3/4]" />
                      <div className="min-w-0">
                        <p className="kicker !text-[0.58rem] text-muted-foreground">{fmtTime(a.createdAt)} · {activityLabel(a.activityType)}</p>
                        <p className="mt-1 font-display text-2xl leading-tight truncate">{a.title}</p>
                        {p && <p className="text-sm text-muted-foreground truncate">{p.title}{p.deletedAt ? ' · in trash' : ''}</p>}
                      </div>
                      <div className="col-span-2 md:col-span-1 flex flex-wrap gap-2 md:justify-end">
                        {p && !p.deletedAt && <Link href={projectHref(p)} className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs hover:border-primary" data-testid={`link-open-${a.id}`}>Open <ArrowUpRight size={12} /></Link>}
                        <button onClick={() => setOpenProject(a.projectId)} className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs hover:border-[hsl(var(--jade))]" data-testid={`button-versions-${a.id}`}><HistoryIcon size={12} /> Versions</button>
                        <button disabled={remove.isPending} onClick={() => remove.mutate({ id: a.id }, {
                          onSuccess: () => { invalidateMultiverse(qc); toast({ title: 'Removed from journal', description: 'The world and its versions are untouched.' }); },
                          onError: (e) => toast({ title: 'Could not remove', description: errorMessage(e), variant: 'destructive' }),
                        })} className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs text-muted-foreground hover:text-destructive hover:border-destructive" aria-label={`Remove "${a.title}" from journal`} data-testid={`button-remove-activity-${a.id}`}><EyeOff size={12} /> Hide</button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
      </div>
      {openProject && <VersionsDialog projectId={openProject} onClose={() => setOpenProject(null)} />}
    </div>
  );
}

function summary(v: MultiverseVersion) {
  const s = asSession(v.session);
  return { titles: (s?.possibilities ?? []).map((p) => p.title), favorites: s?.favorites.length ?? 0, checkpoints: s?.checkpoints.length ?? 0, premise: s?.input.text ?? '' };
}

function VersionsDialog({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, go] = useLocation();
  const project = useGetMultiverseProject(projectId, { query: { queryKey: getGetMultiverseProjectQueryKey(projectId), staleTime: 5_000 } });
  const versions = useListMultiverseVersions(projectId, { query: { queryKey: getListMultiverseVersionsQueryKey(projectId), staleTime: 5_000 } });
  const restore = useRestoreMultiverseVersion();
  const dup = useDuplicateMultiverseProject();
  const [pick, setPick] = useState<string[]>([]);
  const [conflict, setConflict] = useState<string | null>(null);
  const list = [...(versions.data ?? [])].sort((a, b) => b.revision - a.revision);
  const pair = pick.map((id) => list.find((v) => v.id === id)).filter(Boolean) as MultiverseVersion[];
  const toggle = (id: string) => setPick((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p.slice(-1), id]));

  const doRestore = (v: MultiverseVersion) => {
    if (!project.data) return;
    restore.mutate({ id: projectId, data: { versionId: v.id, expectedRevision: project.data.revision } }, {
      onSuccess: () => { setConflict(null); invalidateMultiverse(qc); toast({ title: `Restored revision ${v.revision}`, description: 'Saved as a new revision. Newer versions are kept.' }); },
      onError: (e) => { if (isConflict(e)) { setConflict(errorMessage(e)); project.refetch(); versions.refetch(); } else toast({ title: 'Restore failed', description: errorMessage(e), variant: 'destructive' }); },
    });
  };
  const asNew = (v: MultiverseVersion) => dup.mutate({ id: projectId, data: { versionId: v.id } }, {
    onSuccess: (np) => { invalidateMultiverse(qc); toast({ title: 'New world from this version', description: np.title }); onClose(); go(projectHref(np)); },
    onError: (e) => toast({ title: 'Could not copy', description: errorMessage(e), variant: 'destructive' }),
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl max-h-[88dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl">{project.data?.title ?? 'Versions'}</DialogTitle>
          <DialogDescription>{project.data ? `Current revision ${project.data.revision}. Select two versions to compare.` : 'Loading this world...'}</DialogDescription>
        </DialogHeader>
        {conflict && <div role="alert" className="rounded-xl border border-destructive/60 p-3 text-sm">{conflict} <span className="text-muted-foreground">Revisions have been refreshed; you can try again.</span></div>}
        {(versions.isError || project.isError) && <p role="alert" className="text-sm text-destructive">{errorMessage(versions.error ?? project.error, 'Versions could not be loaded.')} <button className="underline" onClick={() => { versions.refetch(); project.refetch(); }}>Retry</button></p>}
        {versions.isLoading ? <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="shimmer h-16 rounded-xl" />)}</div> : (
          <ol className="space-y-2">
            {list.map((v) => {
              const s = summary(v);
              const current = project.data?.revision === v.revision;
              return (
                <li key={v.id} className={`rounded-xl border p-3 flex flex-wrap items-center gap-3 ${pick.includes(v.id) ? 'border-[hsl(var(--jade))]' : ''}`} data-testid={`row-version-${v.id}`}>
                  <label className="flex items-center gap-3 flex-1 min-w-[200px] cursor-pointer">
                    <input type="checkbox" checked={pick.includes(v.id)} onChange={() => toggle(v.id)} className="h-4 w-4 accent-[hsl(var(--jade))]" aria-label={`Compare revision ${v.revision}`} data-testid={`checkbox-compare-${v.id}`} />
                    <span>
                      <span className="font-mono text-xs text-[hsl(var(--brass))]">r{v.revision}{current ? ' · current' : ''}</span>
                      <span className="block font-display text-lg leading-tight">{activityLabel(v.action)} · {s.titles.length} worlds</span>
                      <span className="kicker !text-[0.56rem] text-muted-foreground">{timeAgo(v.createdAt)}</span>
                    </span>
                  </label>
                  <div className="flex gap-2">
                    <button disabled={current || restore.isPending || !project.data} onClick={() => doRestore(v)} className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs disabled:opacity-40 hover:border-primary" data-testid={`button-restore-version-${v.id}`}><RotateCcw size={12} /> Restore</button>
                    <button disabled={dup.isPending} onClick={() => asNew(v)} className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs hover:border-[hsl(var(--jade))]" data-testid={`button-copy-version-${v.id}`}><Copy size={12} /> Restore as new</button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        {pair.length === 2 && <VersionCompare a={pair[0]} b={pair[1]} />}
      </DialogContent>
    </Dialog>
  );
}

function VersionCompare({ a, b }: { a: MultiverseVersion; b: MultiverseVersion }) {
  const [older, newer] = a.revision < b.revision ? [a, b] : [b, a];
  const so = summary(older), sn = summary(newer);
  const added = sn.titles.filter((t) => !so.titles.includes(t));
  const removed = so.titles.filter((t) => !sn.titles.includes(t));
  const rows: [string, string | number, string | number][] = [['Title', older.title, newer.title], ['Worlds', so.titles.length, sn.titles.length], ['Favorites', so.favorites, sn.favorites], ['Checkpoints', so.checkpoints, sn.checkpoints]];
  return (
    <section className="mt-4 rounded-2xl border p-4" aria-label="Version comparison" data-testid="panel-version-compare">
      <h3 className="flex items-center gap-2 font-display text-2xl"><Columns2 size={18} /> r{older.revision} against r{newer.revision}</h3>
      <table className="mt-3 w-full text-sm">
        <tbody>{rows.map(([k, x, y]) => <tr key={k} className="border-t"><th className="py-2 pr-3 text-left kicker !text-[0.58rem] text-muted-foreground">{k}</th><td className="py-2 pr-3">{x}</td><td className={`py-2 ${x !== y ? 'text-[hsl(var(--brass))]' : ''}`}>{y}</td></tr>)}</tbody>
      </table>
      <div className="mt-3 grid sm:grid-cols-2 gap-4 text-sm">
        <div><p className="kicker !text-[0.58rem] text-[hsl(var(--jade))]">Appeared</p><ul className="mt-1 space-y-1">{added.length ? added.map((t) => <li key={t}>+ {t}</li>) : <li className="text-muted-foreground">Nothing new</li>}</ul></div>
        <div><p className="kicker !text-[0.58rem] text-destructive">Gone</p><ul className="mt-1 space-y-1">{removed.length ? removed.map((t) => <li key={t}>- {t}</li>) : <li className="text-muted-foreground">Nothing removed</li>}</ul></div>
      </div>
    </section>
  );
}
