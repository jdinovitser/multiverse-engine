import { useEffect, useState } from 'react';

export interface Prefs { defaultWeirdness: 1 | 2 | 3; calmMotion: boolean }
const KEY = 'multiverse-engine:prefs';
const DEFAULTS: Prefs = { defaultWeirdness: 2, calmMotion: false };

export function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function applyPrefs(p: Prefs) {
  document.documentElement.classList.toggle('calm', p.calmMotion);
}

export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs>(readPrefs);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => applyPrefs(prefs), [prefs]);
  const update = (patch: Partial<Prefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setError(null);
    } catch {
      setError('Preferences apply for this visit but could not be stored on this device.');
    }
  };
  return { prefs, update, error };
}
