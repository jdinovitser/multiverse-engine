import { useState } from 'react';
import { Link } from 'wouter';
import { Star, Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Door, deleteSession, levelName, loadSessions, timeAgo, usePageMeta, type ExplorationSession } from '@/lib/engine';
import { usePrefs } from '@/lib/prefs';
import { useToast } from '@/hooks/use-toast';

function safeLoad(): { sessions: ExplorationSession[]; error: string | null } {
  try { return { sessions: loadSessions(), error: null }; } catch (e) { return { sessions: [], error: e instanceof Error ? e.message : 'Saved sessions could not be read.' }; }
}

export default function SavedPage() {
  usePageMeta('Saved sessions', 'Resume or delete saved explorations, revisit favorites, and set preferences.');
  const [state, setState] = useState(safeLoad);
  const [confirm, setConfirm] = useState<ExplorationSession | null>(null);
  const { toast } = useToast();
  const { prefs, update, error: prefError } = usePrefs();
  const sessions = [...state.sessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const favs = sessions.flatMap((s) => s.possibilities.filter((p) => s.favorites.includes(p.id)).map((p) => ({ p, s })));
  const href = (s: ExplorationSession) => `${s.input.mode === 'what-if' ? '/what-if' : '/make-it-weird'}?session=${encodeURIComponent(s.id)}`;

  const remove = () => {
    if (!confirm) return;
    try {
      deleteSession(confirm.id);
      setState(safeLoad());
      toast({ title: 'Session deleted', description: confirm.title });
    } catch (e) {
      toast({ title: 'Could not delete', description: e instanceof Error ? e.message : 'Storage refused.', variant: 'destructive' });
    }
    setConfirm(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pt-14">
      <p className="kicker text-primary">The archive</p>
      <h1 className="mt-3 text-5xl md:text-6xl">Doors you left ajar</h1>
      <p className="mt-3 text-muted-foreground">Stored only in this browser. Clearing site data removes them.</p>
      {state.error && <div role="alert" className="mt-6 p-4 rounded-xl border border-destructive text-destructive flex justify-between gap-4">{state.error}<button className="underline" onClick={() => setState(safeLoad())}>Retry</button></div>}

      {sessions.length === 0 && !state.error ? (
        <div className="mt-14 flex flex-col items-center text-center py-16 border border-dashed rounded-3xl">
          <Door theme="violet" label="Nothing saved yet" caption="Explore, then press Save" size={110} />
          <div className="mt-8 flex gap-3">
            <Link href="/what-if" className="px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm">Ask a What If</Link>
            <Link href="/make-it-weird" className="px-5 py-2.5 rounded-full border text-sm">Make something weird</Link>
          </div>
        </div>
      ) : (
        <ul className="mt-12 grid gap-4 md:grid-cols-2">
          {sessions.map((s) => (
            <li key={s.id} className="rounded-2xl border bg-card/50 p-6 flex flex-col" data-testid={`card-session-${s.id}`}>
              <div className="flex justify-between gap-4">
                <span className="kicker text-primary">{s.input.mode === 'what-if' ? 'What If?' : `Make It Weird · ${levelName(s.input.weirdness ?? 1)}`}</span>
                <span className="kicker text-muted-foreground">{timeAgo(s.updatedAt)}</span>
              </div>
              <h2 className="mt-3 text-2xl italic">"{s.input.text}"</h2>
              <dl className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-sm">
                <div><dt className="kicker !text-[0.58rem] text-muted-foreground">Started</dt><dd>{new Date(s.createdAt).toLocaleDateString()}</dd></div>
                <div><dt className="kicker !text-[0.58rem] text-muted-foreground">Last explored</dt><dd>{timeAgo(s.history.at(-1)?.timestamp ?? s.updatedAt)}</dd></div>
                <div><dt className="kicker !text-[0.58rem] text-muted-foreground">Worlds</dt><dd>{s.possibilities.length}</dd></div>
                <div><dt className="kicker !text-[0.58rem] text-muted-foreground">Branches</dt><dd>{s.possibilities.filter((p) => p.parentIds.length > 0).length}</dd></div>
                <div><dt className="kicker !text-[0.58rem] text-muted-foreground">Checkpoints</dt><dd>{s.checkpoints.length}</dd></div>
                <div><dt className="kicker !text-[0.58rem] text-muted-foreground">Favorites</dt><dd>{s.favorites.length}</dd></div>
              </dl>
              <div className="mt-6 flex gap-2">
                <Link href={href(s)} className="px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm" data-testid={`link-resume-${s.id}`}>Resume</Link>
                <button onClick={() => setConfirm(s)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-sm hover:border-destructive hover:text-destructive" data-testid={`button-delete-${s.id}`}><Trash2 size={14} /> Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-20">
        <h2 className="text-3xl inline-flex items-center gap-3"><Star size={22} className="text-primary" /> Favorites</h2>
        {favs.length === 0 ? <p className="mt-4 text-muted-foreground text-sm">Star a world inside a saved session and it will gather here.</p> : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favs.map(({ p, s }) => (
              <li key={s.id + p.id} className={`theme-${p.theme}`}>
                <Link href={href(s)} className="block h-full rounded-2xl border p-5 hover:border-[hsl(var(--tone))] transition-colors" data-testid={`link-favorite-${p.id}`}>
                  <span className="block h-1 w-10 rounded-full" style={{ background: 'hsl(var(--tone))' }} />
                  <span className="mt-3 block font-display text-xl">{p.title}</span>
                  <span className="mt-2 block text-sm text-muted-foreground line-clamp-2">{p.twist}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-20 max-w-2xl" aria-labelledby="pref-h">
        <h2 id="pref-h" className="text-3xl">Preferences</h2>
        <div className="mt-6 space-y-6">
          <label className="flex items-center justify-between gap-6 p-4 rounded-xl border">
            <span><span className="block">Calm motion</span><span className="text-sm text-muted-foreground">Stills door swings and drifting. Your system reduced-motion setting is always honoured.</span></span>
            <input type="checkbox" className="h-5 w-5 accent-[hsl(var(--primary))]" checked={prefs.calmMotion} onChange={(e) => update({ calmMotion: e.target.checked })} data-testid="checkbox-calm-motion" />
          </label>
          <div className="p-4 rounded-xl border">
            <span className="block">Default weirdness</span>
            <div role="radiogroup" className="mt-3 flex gap-2">
              {([1, 2, 3] as const).map((l) => (
                <button key={l} role="radio" aria-checked={prefs.defaultWeirdness === l} onClick={() => update({ defaultWeirdness: l })} className={`px-4 py-2 rounded-full text-sm border ${prefs.defaultWeirdness === l ? 'bg-primary text-primary-foreground border-primary' : ''}`} data-testid={`button-pref-level-${l}`}>{levelName(l)}</button>
              ))}
            </div>
          </div>
          {prefError && <p role="alert" className="text-sm text-destructive">{prefError}</p>}
        </div>
      </section>

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Close this door for good?</AlertDialogTitle>
            <AlertDialogDescription>"{confirm?.input.text}" and all its worlds and checkpoints will be removed from this device.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={remove} className="bg-destructive text-destructive-foreground" data-testid="button-confirm-delete">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
