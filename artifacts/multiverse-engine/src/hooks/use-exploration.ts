import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addToSession,
  createCheckpoint,
  createSession,
  generatePossibilities,
  loadSessions,
  restoreCheckpoint,
  saveSession,
  validateInput,
  normalizeInput,
  type ExplorationSession,
  type Mode,
  type Possibility,
} from '@/lib/engine';

interface Meta {
  classification: string;
  keywords: string[];
  notice?: string;
  diversity: number;
  surprise: number;
}

function sessionIdFromUrl() {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('session');
}

export function useExploration(mode: Mode) {
  const [session, setSession] = useState<ExplorationSession | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [savedVersion, setSavedVersion] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const id = sessionIdFromUrl();
    if (!id) return;
    try {
      const found = loadSessions().find((s) => s.id === id);
      if (!found) {
        setLoadError('That saved session could not be found. It may have been deleted.');
        return;
      }
      if (found.input.mode !== mode) {
        setLoadError('That session belongs to the other experience.');
        return;
      }
      setSession(found);
      setSelectedId(found.selectedId ?? found.possibilities[0]?.id ?? null);
      setVersion(1);
      setSavedVersion(1);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Saved sessions could not be read.');
    }
  }, [mode]);

  const commit = useCallback((next: ExplorationSession, select?: string | null) => {
    setSession(next);
    setVersion((v) => v + 1);
    if (select !== undefined) setSelectedId(select);
  }, []);

  const start = useCallback(
    (text: string, weirdness?: 1 | 2 | 3) => {
      const check = validateInput(text);
      if (!check.valid) return check.error ?? 'That input cannot open a door yet.';
      const input = { text: normalizeInput(text), mode, seed: Date.now(), weirdness };
      try {
        const set = generatePossibilities(input);
        setMeta({ classification: set.classification, keywords: set.keywords, notice: set.notice, diversity: set.diversity, surprise: set.surprise });
        let s = createSession(input);
        if (!s.possibilities.length) {
          for (const p of set.possibilities) s = addToSession(s, p, 'generated');
        }
        commit(s, null);
        setSavedVersion(null);
        setError(null);
        if (typeof window !== 'undefined' && window.location.search) {
          window.history.replaceState(null, '', window.location.pathname);
        }
        return null;
      } catch (e) {
        return e instanceof Error ? e.message : 'The engine stalled. Try different words.';
      }
    },
    [mode, commit],
  );

  const add = useCallback(
    (p: Possibility, action: string) => {
      if (!session) return;
      commit(addToSession(session, p, action), p.id);
    },
    [session, commit],
  );

  const update = useCallback(
    (fn: (s: ExplorationSession) => ExplorationSession, select?: string | null) => {
      if (!session) return;
      try {
        const next = fn(session);
        const auto = next.selectedId && next.selectedId !== session.selectedId ? next.selectedId : undefined;
        commit(next, select !== undefined ? select : auto);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'That action failed.');
      }
    },
    [session, commit],
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      if (!session) return;
      const has = session.favorites.includes(id);
      commit({ ...session, favorites: has ? session.favorites.filter((f) => f !== id) : [...session.favorites, id], updatedAt: new Date().toISOString() });
    },
    [session, commit],
  );

  const save = useCallback(() => {
    if (!session) return false;
    try {
      saveSession({ ...session, selectedId: selectedId ?? undefined });
      setSavedVersion(version);
      setError(null);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Saving failed. Your browser storage may be full or blocked.');
      return false;
    }
  }, [session, selectedId, version]);

  const checkpoint = useCallback(
    (label?: string) => update((s) => createCheckpoint(s, label)),
    [update],
  );
  const restore = useCallback(
    (id: string) => {
      if (!session) return;
      try {
        const next = restoreCheckpoint(session, id);
        commit(next, next.selectedId ?? next.possibilities[0]?.id ?? null);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'That checkpoint could not be restored.');
      }
    },
    [session, commit],
  );

  const reset = useCallback(() => {
    setSession(null);
    setSelectedId(null);
    setMeta(null);
    setSavedVersion(null);
    setError(null);
  }, []);

  const roots = useMemo(() => {
    if (!session) return [];
    const r = session.possibilities.filter((p) => p.parentIds.length === 0);
    return (r.length ? r : session.possibilities).slice(0, 3);
  }, [session]);

  const selected = useMemo(
    () => session?.possibilities.find((p) => p.id === selectedId) ?? null,
    [session, selectedId],
  );

  const status: 'unsaved' | 'saved' | 'changed' =
    savedVersion === null ? 'unsaved' : savedVersion === version ? 'saved' : 'changed';

  return {
    session, selected, selectedId, setSelectedId, roots, meta, error, setError, loadError,
    start, add, update, toggleFavorite, save, checkpoint, restore, reset, status,
  };
}

export type Exploration = ReturnType<typeof useExploration>;
