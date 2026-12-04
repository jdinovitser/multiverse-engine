import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { newLab, type LabData } from '../lib/models';
import { loadLab, saveLab, STORAGE_KEY } from '../lib/storage';

interface LabContextValue {
  data: LabData; error: string | null; status: 'saved' | 'error'; recoveryRaw: string | null;
  commit: (recipe: (current: LabData) => LabData) => boolean; reload: () => void;
}
const LabContext = createContext<LabContextValue | null>(null);
export function LabProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => {
    try { return loadLab(window.localStorage); }
    catch { return { data: newLab(), error: 'Browser storage is unavailable. Enable storage before saving; no change has been stored.', recoveryRaw: null }; }
  });
  const [data, setData] = useState(initial.data);
  const [error, setError] = useState<string | null>(initial.error);
  const [recoveryRaw, setRecoveryRaw] = useState<string | null>(initial.recoveryRaw);
  const current = useRef(data);
  const blocked = useRef(Boolean(initial.error));
  const commit = useCallback((recipe: (current: LabData) => LabData): boolean => {
    if (blocked.current) {
      setError('Saving is paused to protect an unreadable or newer saved universe. Export your work, then reload the saved version.');
      return false;
    }
    try {
      // One synchronous transaction per user action. No stale render snapshot followed by a UI reset.
      const next = saveLab(window.localStorage, recipe(structuredClone(current.current)), current.current.revision);
      current.current = next; setData(next); setError(null); setRecoveryRaw(JSON.stringify(next));
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Your change was not saved. Keep this page open and export your work.');
      return false;
    }
  }, []);
  const reload = useCallback(() => {
    try {
      const loaded = loadLab(window.localStorage);
      setRecoveryRaw(loaded.recoveryRaw);
      blocked.current = Boolean(loaded.error); setError(loaded.error);
      if (!loaded.error) { current.current = loaded.data; setData(loaded.data); }
    } catch { blocked.current = true; setError('Browser storage is unavailable. No saved data has been replaced.'); }
  }, []);
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        blocked.current = true;
        setError('This universe changed in another tab. Unsaved editor text is still here. Export it if needed, then reload the latest saved version.');
        setRecoveryRaw(event.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  return <LabContext.Provider value={{ data, error, status: error ? 'error' : 'saved', recoveryRaw, commit, reload }}>{children}</LabContext.Provider>;
}
export function useLab(): LabContextValue {
  const value = useContext(LabContext);
  if (!value) throw new Error('Comic Lab needs its own LabProvider.');
  return value;
}
