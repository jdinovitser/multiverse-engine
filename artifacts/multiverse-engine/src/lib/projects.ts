import type { QueryClient } from '@tanstack/react-query';
import type { MultiverseImage, MultiverseProject } from '@workspace/api-client-react';
import type { ExplorationSession, Possibility } from '@/lib/engine';

/** Server session documents are untyped JSON. Do basic shape checks before trusting them. */
export function asSession(doc: unknown): ExplorationSession | null {
  if (!doc || typeof doc !== 'object') return null;
  const s = doc as Record<string, unknown>;
  if (!Array.isArray(s.possibilities) || !s.input || typeof s.input !== 'object') return null;
  const safe = { favorites: [], checkpoints: [], history: [], ...s };
  return safe as unknown as ExplorationSession;
}

export const modeRoute = (mode: string) => (mode === 'what-if' ? '/explore' : '/create');
export const modeName = (mode: string) => (mode === 'what-if' ? 'Explore' : 'Create');
export const projectHref = (p: Pick<MultiverseProject, 'id' | 'mode'> & { session?: unknown }) => {
  const session = asSession(p.session);
  const lab = p.mode === 'make-it-weird' && (session?.input.lab || session?.uiState?.labSettings || session?.possibilities.some(item => item.experiment));
  return `${lab ? '/lab' : modeRoute(p.mode)}?project=${encodeURIComponent(p.id)}`;
};

/** Finite staleness, refetch on mount/focus: lists stay honest when you return. */
export const LIST_QUERY = { staleTime: 15_000, refetchOnWindowFocus: true, refetchOnMount: true } as const;

export function invalidateMultiverse(qc: QueryClient) {
  return qc.invalidateQueries({ predicate: (q) => typeof q.queryKey[0] === 'string' && (q.queryKey[0] as string).startsWith('/api/multiverse') });
}

export function errorMessage(e: unknown, fallback = 'Something went wrong. Nothing was overwritten.'): string {
  if (!e) return fallback;
  const err = e as { status?: number; data?: unknown; message?: string };
  if (err.status === 409) return 'This world changed somewhere else (another tab or an earlier save). Nothing was overwritten. Refresh to see the newest revision, then try again.';
  const data = err.data as { error?: string; message?: string } | null | undefined;
  if (data && typeof data === 'object') return data.error ?? data.message ?? fallback;
  return err.message || fallback;
}
export const isConflict = (e: unknown) => (e as { status?: number } | null)?.status === 409;

export function newestReadyByProject(images: MultiverseImage[] | undefined) {
  const m = new Map<string, MultiverseImage>();
  for (const img of images ?? []) {
    if (img.status !== 'ready' || !img.url) continue;
    const cur = m.get(img.projectId);
    if (!cur || cur.createdAt < img.createdAt) m.set(img.projectId, img);
  }
  return m;
}
export function readyFor(images: MultiverseImage[] | undefined, projectId: string, possibilityId?: string) {
  return (images ?? [])
    .filter((i) => i.projectId === projectId && i.status === 'ready' && i.url && (!possibilityId || i.possibilityId === possibilityId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
}

export const ACTIVITY_LABEL: Record<string, string> = {
  started: 'Opened a new world', generated: 'Generated possibilities', explored: 'Explored deeper', modified: 'Changed the world',
  variation: 'Made a variation', saved: 'Saved', checkpoint: 'Marked a checkpoint', restored: 'Restored a version', imported: 'Imported from this browser',
  draft: 'Autosaved draft', renamed: 'Renamed', favorited: 'Favorited', completed: 'Completed', reopened: 'Reopened', trashed: 'Moved to trash',
  untrashed: 'Restored from trash', duplicated: 'Duplicated',
};
export const activityLabel = (t: string) => ACTIVITY_LABEL[t] ?? t.replace(/[-_]/g, ' ');

export function sessionStats(s: ExplorationSession | null) {
  if (!s) return { worlds: 0, branches: 0, checkpoints: 0, favorites: 0, splices: 0, mutations: 0 };
  return {
    worlds: s.possibilities.length,
    branches: s.possibilities.filter((p) => p.parentIds.length > 0).length,
    checkpoints: s.checkpoints.length,
    favorites: s.favorites.length,
    splices: s.possibilities.filter((p) => p.parentIds.length > 1).length,
    mutations: s.possibilities.filter((p) => /mutat|weird|strange|twist|flip/i.test(p.operation)).length,
  };
}

export function leadPossibility(s: ExplorationSession | null): Possibility | null {
  if (!s) return null;
  return s.possibilities.find((p) => p.id === s.selectedId) ?? s.possibilities[0] ?? null;
}

export function dayKey(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}
export function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}
